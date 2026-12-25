import { LISTS } from './deletions.js'

/**
 * Goes back to how things were before a change, but keeps anything edited or
 * added since, so undoing a delete never loses newer work.
 *
 * An item put back to an earlier version gets a new time. The change may have
 * been synced already, and on other devices the latest edit wins.
 */
export function undoChange({ before, at }, now, time = Date.now()) {
  const restored = { ...now, profile: { ...before.profile, ...now.profile } }
  LISTS.forEach((key) => {
    const newer = now[key].filter((item) => (item.updatedAt ?? 0) > at)
    const newerById = new Map(newer.map((item) => [item.id, item]))
    const current = new Map(now[key].map((item) => [item.id, item]))
    const old = before[key].map((item) => {
      if (newerById.has(item.id)) return newerById.get(item.id)
      const changed = current.has(item.id) && current.get(item.id) !== item
      return changed ? { ...item, updatedAt: time } : item
    })
    const oldIds = new Set(before[key].map((item) => item.id))
    restored[key] = [...old, ...newer.filter((item) => !oldIds.has(item.id))]
  })
  return restored
}
