import { describe, expect, it } from 'vitest'
import { assignLetter, listRecommenders, reminderLink, removeLetters, renameLetters } from '../src/utils/recommenders.js'

const colleges = [
  { id: 'a', name: 'A', applicationDeadline: '2027-02-01', lors: [{ name: 'Prof. Lee', status: 'asked' }, { name: '', status: 'not-asked' }] },
  { id: 'b', name: 'B', applicationDeadline: '2027-01-01', lors: [{ name: 'prof. lee ', status: 'submitted' }, { name: 'Manager' }] },
]

describe('recommenders', () => {
  it('groups letters by person across colleges, soonest deadline first', () => {
    const people = listRecommenders([{ id: '1', name: 'Prof. Lee', email: 'lee@x.edu' }], colleges)
    expect(people.map((p) => p.name)).toEqual(['Prof. Lee', 'Manager'])
    expect(people[0].letters.map((l) => l.college.name)).toEqual(['B', 'A'])
  })
  it('fills an empty slot before adding one, and never adds twice', () => {
    const lors = assignLetter(colleges[0].lors, 'Manager')
    expect(lors.map((l) => l.name)).toEqual(['Prof. Lee', 'Manager'])
    expect(assignLetter(lors, 'manager')).toHaveLength(2)
    expect(assignLetter(lors, 'New')).toHaveLength(3)
  })
  it('renames and removes everywhere it is used', () => {
    expect(renameLetters(colleges[1].lors, 'Prof. Lee', 'Dr. Lee')[0]).toEqual({ name: 'Dr. Lee', status: 'submitted' })
    expect(removeLetters(colleges[1].lors, 'Prof. Lee')).toHaveLength(1)
  })
  it('drafts a reminder with only the open letters', () => {
    const [lee] = listRecommenders([{ name: 'Prof. Lee', email: 'lee@x.edu' }], colleges)
    const link = decodeURIComponent(reminderLink(lee, (d) => d))
    expect(link).toContain('mailto:lee@x.edu')
    expect(link).toContain('- A (due 2027-02-01)')
    expect(link).not.toContain('- B')
  })
})
