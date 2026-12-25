import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  domainOf, fieldsFromRor, getUSFigures, pickSchool, scorecardQuery, searchUniversities,
} from '../src/utils/universities.js'

const reply = (body, status = 200) => new Response(JSON.stringify(body), { status })
afterEach(() => vi.unstubAllGlobals())

const cmu = {
  id: 'https://ror.org/05x2bcf33',
  names: [
    { types: ['acronym'], value: 'CMU' },
    { types: ['ror_display', 'label'], value: 'Carnegie Mellon University' },
  ],
  links: [{ type: 'wikipedia', value: 'x' }, { type: 'website', value: 'https://www.cmu.edu' }],
  locations: [{ geonames_details: {
    name: 'Pittsburgh', country_code: 'US', country_name: 'United States',
    country_subdivision_code: 'PA', country_subdivision_name: 'Pennsylvania',
  } }],
}

describe('domainOf', () => {
  it('reads the domain from full and bare addresses', () => {
    expect(domainOf('https://www.cmu.edu/about')).toBe('cmu.edu')
    expect(domainOf('www.gatech.edu/')).toBe('gatech.edu')
  })
  it('returns nothing for empty or unusable text', () => {
    for (const bad of ['', undefined, 'not a site', 'localhost']) expect(domainOf(bad)).toBe('')
  })
})

describe('fieldsFromRor', () => {
  it('fills US colleges with the short state code', () => {
    expect(fieldsFromRor(cmu)).toEqual({
      name: 'Carnegie Mellon University', city: 'Pittsburgh', state_: 'PA',
      country: 'USA', website: 'https://www.cmu.edu',
    })
  })
  it('fills colleges elsewhere with the full region name', () => {
    const iitb = {
      names: [{ types: ['ror_display'], value: 'IIT Bombay' }],
      locations: [{ geonames_details: {
        name: 'Mumbai', country_code: 'IN', country_name: 'India',
        country_subdivision_code: 'MH', country_subdivision_name: 'Maharashtra',
      } }],
    }
    expect(fieldsFromRor(iitb)).toEqual({
      name: 'IIT Bombay', city: 'Mumbai', state_: 'Maharashtra', country: 'India', website: '',
    })
  })
})

describe('searchUniversities', () => {
  it('uses OpenAlex suggestions', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply({ results: [
      { display_name: 'Carnegie Mellon University', hint: 'Pittsburgh, USA', external_id: 'https://ror.org/05x2bcf33' },
    ] })))
    expect(await searchUniversities('carneg')).toEqual([
      { rorId: '05x2bcf33', name: 'Carnegie Mellon University', place: 'Pittsburgh, USA' },
    ])
  })
  it('falls back to ROR when OpenAlex fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) =>
      url.includes('openalex') ? reply({}, 429) : reply({ items: [cmu] })))
    expect(await searchUniversities('carnegie mellon')).toEqual([
      { rorId: '05x2bcf33', name: 'Carnegie Mellon University', place: 'Pittsburgh, United States' },
    ])
  })
  it('does not search for a single letter', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    expect(await searchUniversities('c')).toEqual([])
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe('US figures', () => {
  const school = (name, url, extra = {}) => ({
    id: 1, 'school.name': name, 'school.school_url': url, 'school.main_campus': 1, ...extra,
  })
  it('cleans names the Scorecard search cannot handle', () => {
    expect(scorecardQuery('University of California, Los Angeles')).toBe('University of California Los Angeles')
    expect(scorecardQuery('The University of Texas at Dallas')).toBe('University of Texas at Dallas')
    expect(scorecardQuery('Texas A&M University')).toBe('Texas A&M University')
  })
  it('only accepts a school on the same website', () => {
    const results = [
      school('California State University-Los Angeles', 'https://www.calstatela.edu/'),
      school('University of California-Los Angeles', 'www.ucla.edu/'),
    ]
    const ucla = { name: 'University of California, Los Angeles', website: 'https://www.ucla.edu' }
    expect(pickSchool(results, ucla)['school.name']).toBe('University of California-Los Angeles')
    expect(pickSchool(results.slice(0, 1), ucla)).toBeNull()
  })
  it('prefers the main campus when campuses share a website', () => {
    const results = [
      school('Example University-Online', 'example.edu', { 'school.main_campus': 0, 'latest.student.size': 90000 }),
      school('Example University-Main Campus', 'example.edu', { 'latest.student.size': 40000 }),
    ]
    expect(pickSchool(results, { name: 'Example University', website: 'example.edu' })['school.name'])
      .toBe('Example University-Main Campus')
  })
  it('keeps missing figures empty', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply({ results: [
      school('Carnegie Mellon University', 'www.cmu.edu/', { 'latest.cost.tuition.out_of_state': 68776 }),
    ] })))
    const figures = await getUSFigures({ name: 'Carnegie Mellon University', website: 'https://www.cmu.edu' })
    expect(figures).toMatchObject({ undergradTuition: 68776, admissionRate: null })
  })
})
