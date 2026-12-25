import { describe, expect, it } from 'vitest'
import { estimateCost, ownRate, toUSD } from '../src/utils/cost.js'

const college = { id: 'c', tuitionUSD: '30000', livingUSD: '20000', otherUSD: '1000', programYears: '2', appFee: '100' }

describe('estimateCost', () => {
  it('adds up every year and the application fee', () => {
    expect(estimateCost(college)).toMatchObject({ total: 102100, net: 102100, complete: true })
  })
  it('takes off awarded scholarships for this college only', () => {
    const awards = [
      { name: 'Once', collegeLink: 'c', status: 'awarded', amount: '5000', currency: 'USD' },
      { name: 'Yearly', collegeLink: 'c', status: 'awarded', amount: '90000', currency: 'INR', renewable: true },
      { name: 'Not yet', collegeLink: 'c', status: 'applied', amount: '9000' },
      { name: 'Elsewhere', collegeLink: 'x', status: 'awarded', amount: '9000' },
    ]
    expect(estimateCost(college, awards, { INR: 90 })).toMatchObject({ aid: 7000, net: 95100, skipped: [] })
  })
  it('says which award it could not convert instead of guessing', () => {
    const awards = [{ name: 'Euro grant', collegeLink: 'c', status: 'awarded', amount: '1000', currency: 'EUR' }]
    expect(estimateCost(college, awards)).toMatchObject({ aid: 0, skipped: ['Euro grant'] })
  })
  it('counts full tuition awards without an amount, and yearly offer funding', () => {
    const awards = [{ collegeLink: 'c', status: 'awarded', fullTuition: true, renewable: true }]
    expect(estimateCost({ ...college, offer: { fundingUSD: '1000' } }, awards).aid).toBe(62000)
  })
  it('never goes below zero, and needs something to work with', () => {
    expect(estimateCost({ ...college, offer: { fundingUSD: '900000' } }).net).toBe(0)
    expect(estimateCost({ id: 'x', appFee: '90' })).toBeNull()
  })
})

describe('rates', () => {
  it('prefers a rate the student typed in', () => {
    const rates = { values: { INR: 90 } }
    expect(ownRate({ currency: 'INR', rates })).toBe(90)
    expect(ownRate({ currency: 'INR', rates, manualRate: '88' })).toBe(88)
    expect(ownRate({ currency: 'NPR', rates })).toBeNull()
  })
  it('converts to dollars', () => {
    expect(toUSD('900', 'INR', { INR: 90 })).toBe(10)
    expect(toUSD('900', 'XXX')).toBeNull()
  })
})
