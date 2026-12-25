/**
 * University lookup, using free public services that work straight from the
 * browser (no server, no sign-in):
 *
 *  - OpenAlex: suggestions while typing. Knows short names like "MIT" and
 *    lists the best-known match first.
 *  - ROR (Research Organization Registry): city, region, country and website
 *    for a chosen university, anywhere in the world.
 *  - College Scorecard (US Department of Education): cost and size figures,
 *    US universities only.
 */

const OPENALEX = 'https://api.openalex.org'
const ROR = 'https://api.ror.org/v2/organizations'
const SCORECARD = 'https://api.data.gov/ed/collegescorecard/v1/schools.json'
// DEMO_KEY allows about 30 lookups an hour and 50 a day per visitor. See .env.example.
const SCORECARD_KEY = import.meta.env?.VITE_SCORECARD_API_KEY || 'DEMO_KEY'

const TIMEOUT_MS = 10000

async function getJson(url, signal) {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  const res = await fetch(url, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (!res.ok) throw new Error(`Lookup failed (${res.status})`)
  return res.json()
}

/** "https://www.cmu.edu/about" → "cmu.edu" ('' when there is no usable address) */
export function domainOf(website) {
  if (!website) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`)
    const host = url.hostname.replace(/^www\./, '')
    return host.includes('.') ? host : ''
  } catch {
    return ''
  }
}

function sameSite(a, b) {
  if (!a || !b) return false
  return a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`)
}

// ── Suggestions ────────────────────────────────────────────────────────────
function displayName(org) {
  const names = org.names ?? []
  return (names.find((n) => n.types.includes('ror_display')) ?? names[0])?.value ?? ''
}

/** Returns [{ rorId, name, place }] for what has been typed so far. */
export async function searchUniversities(query, signal) {
  const q = query.trim()
  if (q.length < 2) return []

  try {
    const data = await getJson(
      `${OPENALEX}/autocomplete/institutions?filter=type:education&q=${encodeURIComponent(q)}`,
      signal
    )
    const hits = (data.results ?? [])
      .filter((r) => r.external_id?.startsWith('https://ror.org/'))
      .map((r) => ({
        rorId: r.external_id.replace('https://ror.org/', ''),
        name: r.display_name,
        place: r.hint ?? '',
      }))
    if (hits.length > 0) return hits.slice(0, 8)
  } catch (err) {
    if (signal?.aborted) throw err
    // OpenAlex is down or busy: ROR below can search too, just less cleverly
  }

  const data = await getJson(
    `${ROR}?filter=types:education&query=${encodeURIComponent(q)}`,
    signal
  )
  return (data.items ?? []).slice(0, 8).map((org) => {
    const geo = org.locations?.[0]?.geonames_details
    return {
      rorId: org.id.replace('https://ror.org/', ''),
      name: displayName(org),
      place: [geo?.name, geo?.country_name].filter(Boolean).join(', '),
    }
  })
}

// ── Details ────────────────────────────────────────────────────────────────
/** Turns a ROR record into the fields the college form uses. */
export function fieldsFromRor(org) {
  const geo = org.locations?.[0]?.geonames_details ?? {}
  const isUS = geo.country_code === 'US'
  return {
    name: displayName(org),
    city: geo.name ?? '',
    state_: (isUS ? geo.country_subdivision_code : geo.country_subdivision_name) ?? '',
    country: isUS ? 'USA' : geo.country_name ?? '',
    website: org.links?.find((l) => l.type === 'website')?.value ?? '',
  }
}

export async function getUniversity(rorId, signal) {
  return fieldsFromRor(await getJson(`${ROR}/${rorId}`, signal))
}

// ── US cost and size figures ───────────────────────────────────────────────
/** The Scorecard search only does plain words: commas make it fail. */
export function scorecardQuery(name) {
  return name
    .replace(/^the\s+/i, '')
    .replace(/[^\p{L}\p{N}&'\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const words = (name) => scorecardQuery(name).toLowerCase()

/**
 * The name search is loose, so only accept a school on the same website.
 * Several campuses can share one: prefer the main campus with the same name.
 */
export function pickSchool(results, { name, website }) {
  const domain = domainOf(website)
  const score = (r) =>
    (words(r['school.name']).startsWith(words(name)) ? 2 : 0) +
    (r['school.main_campus'] === 1 ? 1 : 0)
  return (
    results
      .filter((r) => sameSite(domainOf(r['school.school_url']), domain))
      .sort(
        (a, b) =>
          score(b) - score(a) ||
          (b['latest.student.size'] ?? 0) - (a['latest.student.size'] ?? 0)
      )[0] ?? null
  )
}

/** Returns official US figures for a university, or null if none are found. */
export async function getUSFigures({ name, website }, signal) {
  const fields = [
    'id', 'school.name', 'school.school_url', 'school.main_campus',
    'latest.cost.tuition.out_of_state',
    'latest.admissions.admission_rate.overall',
    'latest.student.size', 'latest.student.grad_students',
  ]
  const data = await getJson(
    `${SCORECARD}?api_key=${encodeURIComponent(SCORECARD_KEY)}&per_page=100` +
      `&fields=${fields.join(',')}&school.name=${encodeURIComponent(scorecardQuery(name))}`,
    signal
  )
  const school = pickSchool(data.results ?? [], { name, website })
  if (!school) return null
  return {
    scorecardId: school.id,
    name: school['school.name'],
    undergradTuition: school['latest.cost.tuition.out_of_state'] ?? null,
    admissionRate: school['latest.admissions.admission_rate.overall'] ?? null,
    undergrads: school['latest.student.size'] ?? null,
    gradStudents: school['latest.student.grad_students'] ?? null,
  }
}

/** Everything known about a picked university. US figures are a bonus, so they may be null. */
export async function lookupUniversity(rorId, signal) {
  const details = await getUniversity(rorId, signal)
  const usFigures = details.country === 'USA' ? await getUSFigures(details, signal).catch(() => null) : null
  return { ...details, usFigures }
}
