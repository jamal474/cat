import { describe, expect, it, vi } from 'vitest'
import { RESCUE_KEY, STORAGE_KEY, emptyState, loadState, saveState } from '../src/store/storage.js'

function fakeStorage(initial = {}) {
  const data = { ...initial }
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v } }
}

describe('storage', () => {
  it('reads back what it saved', () => {
    const storage = fakeStorage()
    const state = { colleges: [{ id: '1', name: 'A' }], scholarships: [] }
    expect(saveState(state, storage)).toBe(true)
    expect(loadState(storage)).toEqual({ ...emptyState, ...state })
  })
  it('starts empty the first time', () => {
    expect(loadState(fakeStorage())).toEqual(emptyState)
  })
  it('keeps a copy of data it cannot read', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = fakeStorage({ [STORAGE_KEY]: '{"colleges": [' })
    expect(loadState(storage)).toEqual(emptyState)
    expect(storage.data[RESCUE_KEY]).toBe('{"colleges": [')
  })
  it('reports when saving fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const full = { setItem: () => { throw new Error('QuotaExceededError') } }
    expect(saveState(emptyState, full)).toBe(false)
  })
})
