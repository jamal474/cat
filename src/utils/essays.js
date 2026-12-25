export const ESSAY_STATUS = [
  { value: 'not-started', label: 'Not started' },
  { value: 'drafting', label: 'Drafting' },
  { value: 'review', label: 'Being reviewed' },
  { value: 'final', label: 'Final' },
]

/** Counts words in any script that separates them with spaces. */
export const countWords = (text = '') => text.trim().split(/\s+/).filter(Boolean).length

/** Keeps the current draft as a version, unless it is empty or unchanged. */
export function saveVersion(essay, now = Date.now()) {
  const versions = essay.versions ?? []
  if (!essay.draft?.trim() || versions[0]?.text === essay.draft) return essay
  return { ...essay, versions: [{ id: crypto.randomUUID(), text: essay.draft, savedAt: now }, ...versions] }
}
