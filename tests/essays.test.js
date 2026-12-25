import { describe, expect, it } from 'vitest'
import { countWords, saveVersion } from '../src/utils/essays.js'
import { getChecklist } from '../src/utils/checklist.js'

describe('essays', () => {
  it('counts words', () => {
    expect(countWords('  two \n words ')).toBe(2)
    expect(countWords('')).toBe(0)
  })
  it('saves versions newest first and skips repeats', () => {
    let essay = saveVersion({ draft: 'one' }, 1)
    essay = saveVersion(essay, 2)
    expect(essay.versions).toHaveLength(1)
    essay = saveVersion({ ...essay, draft: 'two' }, 3)
    expect(essay.versions.map((v) => v.text)).toEqual(['two', 'one'])
  })
  it('shows on the to-do list until every essay is final', () => {
    const item = getChecklist({ essays: [{ status: 'final' }, { status: 'drafting' }] }).find((i) => i.key === 'essays')
    expect(item).toMatchObject({ done: false, detail: '1 of 2 final' })
  })
})
