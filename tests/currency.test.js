import { describe, expect, it } from 'vitest'
import { CURRENCIES, countryFromBrowser, countryFromTrace } from '../src/utils/currency.js'

describe('currency', () => {
  it('lists currencies by name', () => {
    expect(CURRENCIES).toContainEqual({ code: 'INR', name: 'Indian Rupee' })
    expect(CURRENCIES).toContainEqual({ code: 'NPR', name: 'Nepalese Rupee' })
  })
  it('reads the country from Cloudflare', () => {
    expect(countryFromTrace('fl=1\nip=1.2.3.4\nloc=IN\ntls=TLSv1.3')).toBe('IN')
    expect(countryFromTrace('<!DOCTYPE html>')).toBe('')
  })
  it('does not take the default en-US for being in America', () => {
    expect(countryFromBrowser('en-US', 'Asia/Calcutta')).toBe('')
    expect(countryFromBrowser('en-US', 'America/New_York')).toBe('US')
    expect(countryFromBrowser('en-IN', 'Asia/Calcutta')).toBe('IN')
    expect(countryFromBrowser('en', 'Asia/Calcutta')).toBe('')
  })
})
