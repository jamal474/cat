import { describe, expect, it } from 'vitest'
import { detectDayFirst, guessColumns, parseDate, parseTable, rowsToColleges } from '../src/utils/spreadsheet.js'

describe('parseTable', () => {
  it('reads CSV with quotes, commas and line breaks inside cells', () => {
    expect(parseTable('\uFEFFName,Notes\r\n"UC, Davis","said ""yes""\nthen no"\r\n\r\n')).toEqual([
      ['Name', 'Notes'], ['UC, Davis', 'said "yes"\nthen no'],
    ])
  })
  it('reads rows pasted from a spreadsheet, and semicolon files', () => {
    expect(parseTable('Name\tCity\nNYU\tNew York, NY')).toEqual([['Name', 'City'], ['NYU', 'New York, NY']])
    expect(parseTable('Name;Fee\nTUM;1,5')).toEqual([['Name', 'Fee'], ['TUM', '1,5']])
  })
})

describe('guessColumns', () => {
  it('recognises common headings and skips the rest', () => {
    expect(guessColumns(['University', 'Program', 'Deadline', 'Document deadline', 'App Fee ($)', 'Tuition', 'Mood']))
      .toEqual(['name', 'program', 'applicationDeadline', 'documentDeadline', 'appFee', 'tuitionUSD', ''])
  })
  it('does not take Degree for a GRE score', () => {
    expect(guessColumns(['Program', 'Degree', 'Min GRE'])).toEqual(['program', '', 'greCutoffTotal'])
  })
})

describe('dates', () => {
  it('reads the usual formats', () => {
    for (const text of ['2026-12-15', '15 Dec 2026', 'December 15, 2026', 'Dec 15th 2026', '12/15/2026']) {
      expect(parseDate(text)).toBe('2026-12-15')
    }
    expect(parseDate('03/04/2027', true)).toBe('2027-04-03')
    expect(parseDate('03/04/27', false)).toBe('2027-03-04')
  })
  it('leaves out what is not a real date', () => {
    for (const text of ['rolling', '31/02/2027', 'Dec 2026', '']) expect(parseDate(text, true)).toBe('')
  })
  it('works out the order from the dates themselves', () => {
    expect(detectDayFirst(['03/04/2027', '15/01/2027'])).toBe(true)
    expect(detectDayFirst(['01/15/2027'])).toBe(false)
    expect(detectDayFirst(['03/04/2027'])).toBeNull()
  })
})

it('turns rows into colleges', () => {
  const [college, ...rest] = rowsToColleges(
    [['NYU', 'Accepted', '$62,500.50', 'Reach', '1 Dec 2026'], ['', 'Applied']],
    ['name', 'status', 'tuitionUSD', 'category', 'applicationDeadline']
  )
  expect(college).toEqual({ name: 'NYU', status: 'admitted', tuitionUSD: '62500.50', category: 'ambitious', applicationDeadline: '2026-12-01' })
  expect(rest).toEqual([])
})
