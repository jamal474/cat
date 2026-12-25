import { describe, expect, it } from 'vitest'
import { createBackup, mergeBackup, readBackup } from '../src/utils/backup.js'

const college = (id, extra) => ({ id, name: `College ${id}`, updatedAt: 1, ...extra })

describe('backup', () => {
  it('restores everything it saved, notes included', () => {
    const state = {
      colleges: [college('a', { notes: { type: 'doc', content: [] }, customEvents: [{ id: 'e' }] })],
      scholarships: [{ id: 's', name: 'Grant' }],
      recommenders: [{ id: 'r', name: 'Prof. A' }],
      profile: { greTotal: '320' },
    }
    const { exportedAt, ...restored } = readBackup(createBackup(state))
    expect(restored).toEqual(state)
    expect(exportedAt).toBeTruthy()
  })
  it('refuses files that are not backups', () => {
    for (const bad of ['hello', '{}', 'null', '[]', '{"colleges":"x"}']) {
      expect(() => readBackup(bad)).toThrow(/backup file/)
    }
  })
  it('skips broken entries and repairs missing or repeated ids', () => {
    const { colleges } = readBackup(JSON.stringify({ colleges: [null, { id: 'a' }, { name: 'A' }, college('b'), college('b')] }))
    expect(colleges).toHaveLength(3)
    expect(new Set(colleges.map((c) => c.id)).size).toBe(3)
  })
  it('merges by keeping the newer edit and everything only on this side', () => {
    const mine = { colleges: [college('a', { updatedAt: 5 }), college('b')], scholarships: [] }
    const theirs = { colleges: [college('a', { updatedAt: 2, name: 'old' }), college('b', { updatedAt: 9, name: 'new' }), college('c')], scholarships: [] }
    expect(mergeBackup(mine, theirs).colleges.map((c) => c.name)).toEqual(['College a', 'new', 'College c'])
  })
})
