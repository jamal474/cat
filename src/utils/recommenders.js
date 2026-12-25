/**
 * Recommenders are matched to each college's letters by name, so names typed
 * into a college before this page existed show up here by themselves.
 */

export const LETTER_STATUS = [
  { value: 'not-asked', label: 'Not asked' },
  { value: 'asked', label: 'Asked' },
  { value: 'submitted', label: 'Submitted' },
]

export const sameName = (a = '', b = '') => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Everyone who writes letters: [{ ...recommender, letters: [{ college, index, status }] }] */
export function listRecommenders(recommenders, colleges) {
  const people = recommenders.map((r) => ({ ...r, letters: [] }))
  colleges.forEach((college) =>
    (college.lors ?? []).forEach((lor, index) => {
      if (!lor.name?.trim()) return
      let person = people.find((p) => sameName(p.name, lor.name))
      if (!person) {
        person = { name: lor.name.trim(), letters: [] }
        people.push(person)
      }
      person.letters.push({ college, index, status: lor.status ?? 'not-asked' })
    })
  )
  people.forEach((p) =>
    p.letters.sort((a, b) =>
      (a.college.applicationDeadline || '9999').localeCompare(b.college.applicationDeadline || '9999'))
  )
  return people
}

/** Puts a name in the first empty letter slot of a college, or adds a slot. */
export function assignLetter(lors = [], name) {
  if (lors.some((l) => sameName(l.name, name))) return lors
  const slot = lors.findIndex((l) => !l.name?.trim())
  if (slot === -1) return [...lors, { name, status: 'not-asked' }]
  return lors.map((l, i) => (i === slot ? { ...l, name } : l))
}

export const renameLetters = (lors = [], from, to) =>
  lors.map((l) => (sameName(l.name, from) ? { ...l, name: to } : l))

export const removeLetters = (lors = [], name) => lors.filter((l) => !sameName(l.name, name))

/** An email draft that lists what is still open, for the user's own mail app. */
export function reminderLink(person, formatDate) {
  const open = person.letters.filter((l) => l.status !== 'submitted')
  const lines = open.map(({ college }) =>
    `- ${college.name}${college.program ? `, ${college.program}` : ''}` +
    (college.applicationDeadline ? ` (due ${formatDate(college.applicationDeadline)})` : ''))
  const body = `Hi ${person.name},\n\nThank you for supporting my applications. These letters are still open:\n\n${lines.join('\n')}\n\nPlease let me know if you need anything from me.\n\nThank you!`
  return `mailto:${encodeURIComponent(person.email ?? '')}?subject=${encodeURIComponent('Recommendation letters for my applications')}&body=${encodeURIComponent(body)}`
}
