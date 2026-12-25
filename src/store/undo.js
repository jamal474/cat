const LISTS = ['colleges', 'scholarships', 'recommenders']

/**
 * Goes back to how things were before a change, but keeps anything edited or
 * added since, so undoing a delete never loses newer work.
 */
export function undoChange({ before, at }, now) {
  const restored = { ...now, profile: { ...before.profile, ...now.profile } }
  LISTS.forEach((key) => {
    const newer = now[key].filter((item) => (item.updatedAt ?? 0) > at)
    const newerById = new Map(newer.map((item) => [item.id, item]))
    const old = before[key].map((item) => newerById.get(item.id) ?? item)
    const oldIds = new Set(before[key].map((item) => item.id))
    restored[key] = [...old, ...newer.filter((item) => !oldIds.has(item.id))]
  })
  return restored
}
