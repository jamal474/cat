import { describe, expect, it } from 'vitest'
import { collectEvents } from '../src/utils/events.js'

describe('collectEvents', () => {
  it('gathers deadlines, own milestones and scholarships in date order', () => {
    const events = collectEvents(
      [{ id: 'c1', name: 'A', applicationDeadline: '2099-12-15', customEvents: [{ id: 'e1', label: 'Campus visit', date: '2099-10-01' }] }],
      [{ id: 's1', name: 'Grant', deadline: '2099-11-01', amount: '1000', currency: 'INR' }]
    )
    expect(events.map((e) => e.label)).toEqual(['Campus visit', 'Scholarship Deadline', 'Application Deadline'])
    expect(events[1].program).toBe('₹1,000')
  })
  it('adds the deposit deadline of an offer', () => {
    const college = { id: 'c1', name: 'A', status: 'admitted', offer: { depositDeadline: '2099-04-15' } }
    expect(collectEvents([college], [])[0].label).toMatch(/deposit/)
    expect(collectEvents([{ ...college, status: 'rejected' }], [])).toEqual([])
  })
  it('marks past dates', () => {
    const [ev] = collectEvents([{ id: 'c1', name: 'A', decisionDate: '2001-01-01' }], [])
    expect(ev.isPast).toBe(true)
  })
})
