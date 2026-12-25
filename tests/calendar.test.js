import { describe, expect, it } from 'vitest'
import { toICS } from '../src/utils/calendar.js'

const event = { id: 'c1-Application', date: '2026-12-31', entity: 'University of California, Davis', label: 'Application Deadline', program: 'MS CS' }

describe('toICS', () => {
  const ics = toICS([event], new Date('2026-12-01T10:00:00Z'))
  it('writes an all-day event that ends the next day, across a year end', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231\r\n')
    expect(ics).toContain('DTEND;VALUE=DATE:20270101\r\n')
    expect(ics).toContain('DTSTAMP:20261201T100000Z\r\n')
  })
  it('escapes commas', () => {
    expect(ics).toContain('SUMMARY:University of California\\, Davis: Application Deadline')
  })
  it('keeps every line within 75 bytes without losing text', () => {
    const entity = 'भारतीय प्रौद्योगिकी संस्थान मुम्बई '.repeat(4)
    const long = toICS([{ ...event, entity }])
    for (const line of long.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(long.replaceAll('\r\n ', '')).toContain(entity)
  })
})
