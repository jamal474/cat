/** Reading and writing the tracker's data in this browser's localStorage. */

export const STORAGE_KEY = 'ms-tracker-v1' // unchanged since v1.0, so existing data keeps working
export const RESCUE_KEY = `${STORAGE_KEY}-unreadable`

export const emptyState = {
  colleges: [],
  scholarships: [],
  recommenders: [],
  profile: {}, // the student's own scores and currency
  profileUpdatedAt: 0,
  deleted: {}, // { id: time }, see deletions.js
}

/** Fills in whatever older or partial data doesn't have. */
export function normalizeState(data) {
  const list = (value) => (Array.isArray(value) ? value : [])
  return {
    ...emptyState,
    ...data,
    colleges: list(data.colleges),
    scholarships: list(data.scholarships),
    recommenders: list(data.recommenders),
    profile: data.profile && typeof data.profile === 'object' ? data.profile : {},
    deleted: data.deleted && typeof data.deleted === 'object' ? data.deleted : {},
  }
}

/** Turns saved text into app state. Throws if it isn't usable. */
export function parseState(raw) {
  const data = JSON.parse(raw)
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Not tracker data')
  return normalizeState(data)
}

export function loadState(storage = localStorage) {
  let raw = null
  try {
    raw = storage.getItem(STORAGE_KEY)
    return raw ? parseState(raw) : emptyState
  } catch (err) {
    console.error('Could not read saved data:', err)
    // The next save would overwrite it, so keep the original to recover from
    try {
      if (raw) storage.setItem(RESCUE_KEY, raw)
    } catch { /* storage is full or blocked */ }
    return emptyState
  }
}

/** Returns true if the data was saved. */
export function saveState(state, storage = localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch (err) {
    console.error('Could not save data:', err)
    return false
  }
}
