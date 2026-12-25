export const LISTS = ['colleges', 'scholarships', 'recommenders']

/**
 * Notes what a change removed, as { id: time }. Without this, another device
 * that still has the item would bring it back on the next sync.
 */
export function trackDeletions(prev, next, now = Date.now()) {
  const deleted = { ...prev.deleted }
  let result = next
  LISTS.forEach((key) => {
    if (prev[key] === next[key]) return
    const ids = new Set(next[key].map((item) => item.id))
    prev[key].forEach((item) => {
      if (!ids.has(item.id) && !item.sample) deleted[item.id] = now
    })
    // Undone, or restored from a backup: it has to count as newer than its deletion
    if (next[key].some((item) => deleted[item.id])) {
      result = {
        ...result,
        [key]: next[key].map((item) => (deleted[item.id] ? { ...item, updatedAt: now } : item)),
      }
      next[key].forEach((item) => delete deleted[item.id])
    }
  })
  return { ...result, deleted }
}

/**
 * The same profile with every value emptied. Profiles are combined between
 * devices, so a value has to be blank, not missing, to be cleared everywhere.
 */
export function blankProfile(profile) {
  return Object.fromEntries(
    Object.entries(profile)
      .filter(([key]) => key !== 'rates')
      .map(([key, value]) => [key, value && typeof value === 'object' ? blankProfile(value) : ''])
  )
}
