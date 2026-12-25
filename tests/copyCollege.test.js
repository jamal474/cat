import { expect, it } from 'vitest'
import { copyCollege } from '../src/utils/copyCollege.js'

it('copies the university but not the application', () => {
  const original = {
    id: 'a', name: 'NYU', city: 'New York', englishTests: [{ type: 'TOEFL', cutoffScore: '100' }],
    program: 'MS CS', status: 'applied', applicationDeadline: '2026-12-01', notes: {}, essays: [{}], todos: [{}],
  }
  const copy = copyCollege(original)
  expect(copy).toEqual({ name: 'NYU', city: 'New York', englishTests: [{ type: 'TOEFL', cutoffScore: '100' }] })
  copy.englishTests[0].cutoffScore = '90'
  expect(original.englishTests[0].cutoffScore).toBe('100')
})
