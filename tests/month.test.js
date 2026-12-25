import { describe, expect, it } from 'vitest'
import { addDays, addMonths, firstWeekday, monthWeeks, today, weekday } from '../src/utils/month.js'

describe('moving through dates', () => {
  it('crosses months, years and leap days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
  })
  it('stays inside a shorter month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28')
    expect(addMonths('2027-01-15', -1)).toBe('2026-12-15')
    expect(addMonths('2028-02-29', 12)).toBe('2029-02-28')
  })
  it('knows the weekday', () => {
    expect(weekday('2026-12-26')).toBe(6)
  })
})

describe('the weeks of a month', () => {
  it('starts on the chosen day and covers the whole month', () => {
    const weeks = monthWeeks('2027-01-20', 0)
    expect(weeks[0][0]).toBe('2026-12-27')
    expect(weeks.at(-1)).toContain('2027-01-31')
    expect(weeks).toHaveLength(6)
    expect(monthWeeks('2027-01-20', 1)[0][0]).toBe('2026-12-28')
  })
  it('has no spare weeks', () => {
    expect(monthWeeks('2027-02-10', 1)).toHaveLength(4)
  })
  it('follows the country, and falls back to Sunday', () => {
    expect([0, 1]).toContain(firstWeekday('en-GB'))
    expect(firstWeekday('not a language')).toBe(0)
  })
})

it('gives today by the local clock', () => {
  expect(today(new Date(2027, 0, 5, 0, 30))).toBe('2027-01-05')
})
