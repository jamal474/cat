import { downloadFile } from './download.js'

const APP_ID = 'college-application-tracker'

export function createBackup({ colleges, scholarships, recommenders, profile }) {
  return JSON.stringify(
    { app: APP_ID, format: 1, exportedAt: new Date().toISOString(), colleges, scholarships, recommenders, profile },
    null,
    2
  )
}

function cleanList(list) {
  if (list === undefined) return []
  if (!Array.isArray(list)) throw new Error('not a list')
  const seen = new Set()
  return list
    .filter((item) => item && typeof item === 'object' && typeof item.name === 'string')
    .map((item) => {
      const id = typeof item.id === 'string' && !seen.has(item.id) ? item.id : crypto.randomUUID()
      seen.add(id)
      return { ...item, id }
    })
}

/** Reads a backup file. Throws an Error with a message fit to show. */
export function readBackup(text) {
  try {
    const data = JSON.parse(text)
    if (!data || (!data.colleges && !data.scholarships)) throw new Error('nothing in it')
    return {
      exportedAt: data.exportedAt ?? null,
      colleges: cleanList(data.colleges),
      scholarships: cleanList(data.scholarships),
      recommenders: cleanList(data.recommenders),
      profile: data.profile && typeof data.profile === 'object' ? data.profile : {},
    }
  } catch {
    throw new Error("This doesn't look like a College Tracker backup file.")
  }
}

function mergeList(current, incoming) {
  const byId = new Map(current.map((item) => [item.id, item]))
  incoming.forEach((item) => {
    const mine = byId.get(item.id)
    if (!mine || (item.updatedAt ?? 0) > (mine.updatedAt ?? 0)) byId.set(item.id, item)
  })
  return [...byId.values()]
}

/** Adds a backup to the current data. For items in both, the newer edit wins. */
export function mergeBackup(state, backup) {
  return {
    colleges: mergeList(state.colleges, backup.colleges),
    scholarships: mergeList(state.scholarships, backup.scholarships),
    recommenders: mergeList(state.recommenders ?? [], backup.recommenders ?? []),
    profile: { ...backup.profile, ...state.profile },
  }
}

const DAY = 86400000

/** True when there is unsaved work worth reminding about. */
export function needsBackup(state, now = Date.now()) {
  if ((state.backupSnoozedUntil ?? 0) > now) return false
  const mine = [...state.colleges, ...state.scholarships].filter((item) => !item.sample)
  if (mine.length === 0) return false
  if (!state.lastBackupAt) {
    return Math.min(...mine.map((item) => item.createdAt ?? 0)) < now - 7 * DAY
  }
  return state.lastBackupAt < now - 30 * DAY && mine.some((item) => (item.updatedAt ?? 0) > state.lastBackupAt)
}

/** Starts the download of a backup file. */
export function downloadBackup(state) {
  const day = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time
  downloadFile(`college-tracker-backup-${day}.json`, createBackup(state), 'application/json')
}
