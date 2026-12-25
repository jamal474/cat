import { describe, expect, it } from 'vitest'
import { filterOptions, findByTyping } from '../src/utils/listbox.js'

const options = [
  { value: 'AFN', label: 'Afghan Afghani', hint: 'AFN' },
  { value: 'AUD', label: 'Australian Dollar', hint: 'AUD' },
  { value: 'INR', label: 'Indian Rupee', hint: 'INR' },
  { value: 'IDR', label: 'Indonesian Rupiah', hint: 'IDR' },
  { value: 'STN', label: 'São Tomé Dobra', hint: 'STN' },
]
const values = (query) => filterOptions(options, query).map((o) => o.value)

describe('searching a list', () => {
  it('shows everything until something is typed', () => {
    expect(values('  ')).toHaveLength(5)
  })
  it('finds a word inside the name, or the code', () => {
    expect(values('rup')).toEqual(['INR', 'IDR'])
    expect(values('aud')).toEqual(['AUD'])
  })
  it('puts names that start with it first', () => {
    expect(values('a')[0]).toBe('AFN')
    expect(values('d')).toEqual(['AUD', 'STN', 'INR', 'IDR'])
  })
  it('does not need accents', () => {
    expect(values('sao')).toEqual(['STN'])
  })
  it('finds nothing for nonsense', () => {
    expect(values('zzz')).toEqual([])
  })
})

describe('typing letters in a short list', () => {
  it('goes to the next match, and starts over at the end', () => {
    expect(findByTyping(options, 'i', 0)).toBe(2)
    expect(findByTyping(options, 'i', 2)).toBe(3)
    expect(findByTyping(options, 'i', 3)).toBe(2)
  })
  it('narrows as more letters come', () => {
    expect(findByTyping(options, 'indo', 2)).toBe(3)
    expect(findByTyping(options, 'ind', 2)).toBe(2)
  })
  it('stays put without a match', () => {
    expect(findByTyping(options, 'z', 1)).toBe(1)
  })
})
