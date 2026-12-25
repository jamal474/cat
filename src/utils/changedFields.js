/** The fields of `after` that differ from `before`, so saving a form leaves the rest alone. */
export function changedFields(before, after) {
  return Object.fromEntries(
    Object.entries(after).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(before[key]))
  )
}
