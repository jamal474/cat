import { describe, expect, it } from 'vitest'
import { undoChange } from '../src/store/undo.js'
import { needsBackup } from '../src/utils/backup.js'
import { emptyState } from '../src/store/storage.js'

const c = (id, updatedAt, extra) => ({ id, updatedAt, ...extra })
const state = (colleges) => ({ ...emptyState, colleges })
const DAY = 86400000

describe('undoChange', () => {
  it('puts a deleted item back where it was', () => {
    const before = state([c('a', 1), c('b', 1), c('d', 1)])
    expect(undoChange({ before, at: 10 }, state([c('a', 1), c('d', 1)])).colleges.map((x) => x.id)).toEqual(['a', 'b', 'd'])
  })
  it('keeps edits and additions made after the delete', () => {
    const before = state([c('a', 1, { name: 'old' }), c('b', 1)])
    const now = state([c('a', 20, { name: 'new' }), c('z', 21)])
    const { colleges } = undoChange({ before, at: 10 }, now)
    expect(colleges.map((x) => x.id)).toEqual(['a', 'b', 'z'])
    expect(colleges[0].name).toBe('new')
  })
  it('makes a changed item count as the latest version once it is put back', () => {
    const same = c('b', 1)
    const before = state([c('a', 1, { status: 'applied' }), same])
    const now = state([c('a', 9, { status: 'admitted' }), same])
    const { colleges } = undoChange({ before, at: 10 }, now, 30)
    expect(colleges[0]).toEqual(c('a', 30, { status: 'applied' }))
    expect(colleges[1]).toBe(same)
  })
  it('drops what a replaced backup brought in', () => {
    const before = state([c('mine', 1)])
    expect(undoChange({ before, at: 10 }, state([c('theirs', 5)])).colleges.map((x) => x.id)).toEqual(['mine'])
  })
})

describe('needsBackup', () => {
  const now = 100 * DAY
  const mine = (days, extra) => state([{ id: 'a', createdAt: now - days * DAY, updatedAt: now - days * DAY, ...extra }])
  it('waits a week before the first reminder', () => {
    expect(needsBackup(mine(3), now)).toBe(false)
    expect(needsBackup(mine(8), now)).toBe(true)
  })
  it('reminds again after a month, only if something changed', () => {
    expect(needsBackup({ ...mine(8), lastBackupAt: now - 40 * DAY }, now)).toBe(true)
    expect(needsBackup({ ...mine(50), lastBackupAt: now - 40 * DAY }, now)).toBe(false)
    expect(needsBackup({ ...mine(1), lastBackupAt: now - 5 * DAY }, now)).toBe(false)
  })
  it('ignores example data and respects "later"', () => {
    expect(needsBackup(mine(8, { sample: true }), now)).toBe(false)
    expect(needsBackup({ ...mine(8), backupSnoozedUntil: now + DAY }, now)).toBe(false)
  })
})
