import { describe, expect, it } from 'vitest'
import { emptyState } from '../src/store/storage.js'
import { blankProfile, trackDeletions } from '../src/store/deletions.js'
import { applyShared, fingerprint, mergeShared, readShared, toShared } from '../src/sync/merge.js'
import { syncOnce } from '../src/sync/syncOnce.js'

const NOW = Date.now()
const c = (id, ago, extra) => ({ id, name: id, updatedAt: NOW - ago, ...extra })
const state = (colleges, extra) => ({ ...emptyState, colleges, ...extra })
const names = (s) => s.colleges.map((x) => x.name).sort()
const bothWays = (a, b) => {
  const [x, y] = [mergeShared(toShared(a), toShared(b)), mergeShared(toShared(b), toShared(a))]
  expect(fingerprint(x)).toBe(fingerprint(y))
  return x
}

describe('merging devices', () => {
  it('keeps everything from both, and the later edit of the same college', () => {
    const phone = state([c('a', 50, { name: 'old' }), c('p', 10)])
    const laptop = state([c('a', 5, { name: 'new' }), c('l', 10)])
    expect(names(bothWays(phone, laptop))).toEqual(['l', 'new', 'p'])
  })
  it('agrees on one version when two edits have the same time', () => {
    bothWays(state([c('a', 5, { city: 'X' })]), state([c('a', 5, { city: 'Y' })]))
  })
  it('does not bring back what was deleted on another device', () => {
    const before = state([c('a', 50), c('b', 50)])
    const phone = trackDeletions(before, state([c('b', 50)]), NOW - 5)
    expect(names(bothWays(phone, before))).toEqual(['b'])
  })
  it('keeps a college that was edited after it was deleted elsewhere', () => {
    const phone = state([], { deleted: { a: NOW - 50 } })
    expect(names(bothWays(phone, state([c('a', 5)])))).toEqual(['a'])
  })
  it('brings a college back everywhere when the delete is undone', () => {
    const before = state([c('a', 50)])
    const gone = trackDeletions(before, state([]), NOW - 20)
    const undone = trackDeletions(gone, { ...gone, colleges: before.colleges }, NOW - 10)
    expect(undone.deleted).toEqual({})
    expect(names(bothWays(undone, gone))).toEqual(['a'])
  })
  it('forgets very old deletions', () => {
    const old = state([], { deleted: { a: NOW - 200 * 86400000 } })
    expect(bothWays(old, state([])).deleted).toEqual({})
  })
  it('combines scores, preferring the later profile', () => {
    const phone = state([], { profile: { greTotal: '300', currency: 'INR', english: { IELTS: { total: '7' } } }, profileUpdatedAt: 1 })
    const laptop = state([], { profile: { greTotal: '320', english: { TOEFL: { total: '100' } } }, profileUpdatedAt: 2 })
    expect(bothWays(phone, laptop).profile).toEqual({
      greTotal: '320', currency: 'INR', english: { IELTS: { total: '7' }, TOEFL: { total: '100' } },
    })
  })
  it('prefers a chosen currency over a guessed one', () => {
    const guessed = state([], { profile: { currency: 'EUR', currencyGuessed: true }, profileUpdatedAt: 9 })
    const chosen = state([], { profile: { currency: 'INR' }, profileUpdatedAt: 1 })
    expect(bothWays(guessed, chosen).profile.currency).toBe('INR')
  })
  it('clears scores everywhere after deleting everything', () => {
    const profile = { greTotal: '300', english: { IELTS: { total: '7' } } }
    const cleared = state([], { profile: blankProfile(profile), profileUpdatedAt: 9 })
    expect(bothWays(state([], { profile, profileUpdatedAt: 1 }), cleared).profile)
      .toEqual({ greTotal: '', english: { IELTS: { total: '' } } })
  })
})

describe('applying another device', () => {
  it('returns the same state when there is nothing new', () => {
    const mine = state([c('a', 5), c('b', 5)])
    expect(applyShared(mine, toShared(state([c('b', 5), c('a', 5)])))).toBe(mine)
  })
  it('keeps example data, rates and backup dates on this device', () => {
    const mine = state([c('s', 5, { sample: true })], { profile: { rates: { date: 'x' } }, lastBackupAt: 7 })
    expect(toShared(mine)).toMatchObject({ colleges: [], profile: {} })
    const next = applyShared(mine, toShared(state([c('a', 5)])))
    expect(names(next)).toEqual(['a', 's'])
    expect(next).toMatchObject({ profile: { rates: { date: 'x' } }, lastBackupAt: 7 })
  })
})

describe('reading the file', () => {
  it('refuses files it does not understand', () => {
    expect(() => readShared({})).toThrow(/could not be read/)
    expect(() => readShared({ ...toShared(emptyState), format: 99 })).toThrow(/newer version/)
    expect(readShared(toShared(emptyState)).colleges).toEqual([])
  })
})

describe('syncOnce', () => {
  /** A pretend Drive that remembers its files and counts writes. */
  function fakeDrive(files = []) {
    const drive = {
      files, writes: 0,
      findFiles: async () => files.map(({ id }) => ({ id })),
      readFile: async (_, id) => structuredClone(files.find((f) => f.id === id).data),
      writeFile: async (_, id, data) => {
        drive.writes++
        const copy = structuredClone(data)
        if (id) files.find((f) => f.id === id).data = copy
        else files.push({ id: `f${files.length}`, data: copy })
      },
      deleteFile: async (_, id) => { files.splice(files.findIndex((f) => f.id === id), 1) },
    }
    return drive
  }

  it('carries changes from one device to the other, then stops writing', async () => {
    const drive = fakeDrive()
    let phone = state([c('a', 50)])
    let laptop = state([c('b', 40)])
    phone = applyShared(phone, await syncOnce('t', toShared(phone), drive))
    laptop = applyShared(laptop, await syncOnce('t', toShared(laptop), drive))
    phone = applyShared(phone, await syncOnce('t', toShared(phone), drive))
    expect(names(phone)).toEqual(['a', 'b'])
    expect(names(laptop)).toEqual(['a', 'b'])
    const writes = drive.writes
    await syncOnce('t', toShared(phone), drive)
    await syncOnce('t', toShared(laptop), drive)
    expect(drive.writes).toBe(writes)
  })
  it('never overwrites a file it cannot read', async () => {
    const drive = fakeDrive([{ id: 'x', data: null }])
    await expect(syncOnce('t', toShared(state([c('a', 1)])), drive)).rejects.toThrow(/could not be read/)
    expect(drive.writes).toBe(0)
  })
  it('joins two files made at the same moment into one', async () => {
    const drive = fakeDrive([{ id: 'x', data: toShared(state([c('a', 1)])) }, { id: 'y', data: toShared(state([c('b', 1)])) }])
    const merged = await syncOnce('t', toShared(emptyState), drive)
    expect(names(merged)).toEqual(['a', 'b'])
    expect(drive.files.map((f) => f.id)).toEqual(['x'])
    expect(names(drive.files[0].data)).toEqual(['a', 'b'])
  })
})
