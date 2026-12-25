import { describe, expect, it } from 'vitest'
import { groupForSummary, summaryText } from '../src/utils/summary.js'

const colleges = [
  { id: 'a', name: 'A', status: 'applying', program: 'MS CS', applicationDeadline: '2099-01-05', tuitionUSD: '10000' },
  { id: 'b', name: 'B', status: 'admitted' },
  { id: 'c', name: 'C', status: 'rejected' },
]

describe('summary', () => {
  it('puts offers first and leaves out rejections unless asked', () => {
    expect(groupForSummary(colleges).map((g) => g.label)).toEqual(['Admitted', 'Applying'])
    expect(groupForSummary(colleges, { hideRejected: false }).at(-1).label).toBe('Rejected')
  })
  it('writes plain text, with costs only when wanted', () => {
    const groups = groupForSummary(colleges)
    expect(summaryText(groups, { title: 'Mine' })).toContain('- A: MS CS; due Jan 5, 2099; about $20,000 in total (tuition only)')
    expect(summaryText(groups, { title: 'Mine', costs: false })).not.toContain('$')
    expect(summaryText(groups, { title: 'Mine' })).toContain('\n- B')
  })
})
