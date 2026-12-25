import { LISTS } from '../store/deletions.js'

/** Raise this when an older version of the app couldn't read the file any more. */
export const FORMAT = 1
const APP_ID = 'college-application-tracker'
const KEEP_DELETIONS = 180 * 86400000

/** What is shared between devices. Example data, exchange rates and backup dates stay behind. */
export function toShared(state) {
  // eslint-disable-next-line no-unused-vars
  const { rates, ...profile } = state.profile ?? {}
  return {
    app: APP_ID,
    format: FORMAT,
    ...Object.fromEntries(LISTS.map((key) => [key, state[key].filter((item) => !item.sample)])),
    profile,
    profileUpdatedAt: state.profileUpdatedAt ?? 0,
    deleted: state.deleted ?? {},
  }
}

/** Checks a downloaded file. Throws rather than guessing, so it is never overwritten by mistake. */
export function readShared(data) {
  if (data?.app !== APP_ID || !LISTS.every((key) => Array.isArray(data[key]))) {
    throw new Error('The file in Google Drive could not be read, so nothing was changed.')
  }
  if (data.format > FORMAT) {
    throw new Error('Another device uses a newer version of CAT. Reload this page to update.')
  }
  return { profile: {}, profileUpdatedAt: 0, deleted: {}, ...data }
}

/** The later edit. On a tie, both devices have to pick the same one, or they'd never agree. */
function newer(a, b) {
  const diff = (a.updatedAt ?? 0) - (b.updatedAt ?? 0)
  if (diff !== 0) return diff > 0 ? a : b
  const [x, y] = [JSON.stringify(a), JSON.stringify(b)]
  if (x.length !== y.length) return x.length > y.length ? a : b
  return x >= y ? a : b
}

function mergeProfiles(a, b) {
  const [older, latest] =
    a.profileUpdatedAt < b.profileUpdatedAt ||
    (a.profileUpdatedAt === b.profileUpdatedAt && JSON.stringify(a.profile) < JSON.stringify(b.profile))
      ? [a.profile, b.profile]
      : [b.profile, a.profile]
  const profile = { ...older, ...latest }
  // A currency someone chose beats one the app guessed on another device
  const chosen = [latest, older].find((p) => p.currency && !p.currencyGuessed)
  if (chosen && profile.currencyGuessed) Object.assign(profile, { currency: chosen.currency, currencyGuessed: false })
  if (older.english || latest.english) profile.english = { ...older.english, ...latest.english }
  return profile
}

/** Combines two devices' data. The order of the arguments doesn't change what is in the result. */
export function mergeShared(a, b, now = Date.now()) {
  const deleted = {}
  ;[a.deleted, b.deleted].forEach((map) =>
    Object.entries(map).forEach(([id, time]) => {
      if (time > now - KEEP_DELETIONS) deleted[id] = Math.max(time, deleted[id] ?? 0)
    })
  )

  const merged = { app: APP_ID, format: FORMAT }
  LISTS.forEach((key) => {
    const byId = new Map(a[key].map((item) => [item.id, item]))
    b[key].forEach((item) => {
      const mine = byId.get(item.id)
      byId.set(item.id, mine ? newer(mine, item) : item)
    })
    merged[key] = [...byId.values()].filter((item) => !(deleted[item.id] >= (item.updatedAt ?? 0)))
  })
  return {
    ...merged,
    profile: mergeProfiles(a, b),
    profileUpdatedAt: Math.max(a.profileUpdatedAt, b.profileUpdatedAt),
    deleted,
  }
}

/** The same text for the same data, whatever order it is in. */
export function fingerprint(shared) {
  const sortKeys = (_, value) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([x], [y]) => (x < y ? -1 : 1)))
      : value
  const byId = (list) => [...list].sort((x, y) => (x.id < y.id ? -1 : 1))
  return JSON.stringify({ ...shared, ...Object.fromEntries(LISTS.map((key) => [key, byId(shared[key])])) }, sortKeys)
}

/** Brings another device's data into the state. Returns the same state if nothing is new. */
export function applyShared(state, shared) {
  const mine = toShared(state)
  const merged = mergeShared(mine, shared)
  if (fingerprint(merged) === fingerprint(mine)) return state
  return {
    ...state,
    ...Object.fromEntries(LISTS.map((key) => [key, [...merged[key], ...state[key].filter((i) => i.sample)]])),
    profile: { ...merged.profile, ...(state.profile.rates && { rates: state.profile.rates }) },
    profileUpdatedAt: merged.profileUpdatedAt,
    deleted: merged.deleted,
  }
}
