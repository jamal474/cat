/** Estimates what a degree costs in US dollars, and converts to other currencies. */

const num = (value) => Number(value) || 0
export const DEFAULT_YEARS = 2

/** US dollars for an amount, or null when there is no exchange rate for it. */
export function toUSD(amount, currency = 'USD', rates = {}) {
  if (currency === 'USD') return num(amount)
  return rates[currency] ? num(amount) / rates[currency] : null
}

/**
 * Returns null until there is a tuition or living cost to work with.
 * `aid` counts awarded scholarships linked to the college and the funding in
 * its offer. `skipped` lists awards that couldn't be converted.
 */
export function estimateCost(college, scholarships = [], rates = {}) {
  const tuition = num(college.tuitionUSD)
  const living = num(college.livingUSD)
  const other = num(college.otherUSD)
  if (!tuition && !living) return null

  const years = num(college.programYears) || DEFAULT_YEARS
  const skipped = []
  let aid = num(college.offer?.fundingUSD) * years

  scholarships
    .filter((s) => s.collegeLink === college.id && s.status === 'awarded')
    .forEach((s) => {
      const times = s.renewable ? years : 1
      if (num(s.amount) === 0) {
        if (s.fullTuition) aid += tuition * times
        return
      }
      const usd = toUSD(s.amount, s.currency, rates)
      if (usd === null) skipped.push(s.name)
      else aid += usd * times
    })

  const total = (tuition + living + other) * years + num(college.appFee)
  return {
    years, tuition, living, other, total, aid, skipped,
    net: Math.max(0, total - aid),
    // Comparing totals is only fair when both big parts are known
    complete: tuition > 0 && living > 0,
  }
}

/** Says what a price leaves out, so half a total isn't mistaken for the whole. */
export const partial = (cost) =>
  cost.complete ? '' : cost.tuition ? ' (tuition only)' : ' (living costs only)'

export function formatMoney(amount, currency = 'USD') {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString()}` // not a known currency code
  }
}

/** The rate from USD to the student's own currency: theirs first, then the looked-up one. */
export const ownRate = (profile) =>
  num(profile.manualRate) || (profile.rates?.values?.[profile.currency] ?? null)

/** Raise this when the saved rates change shape, so old ones are looked up again. */
export const RATES_VERSION = 2

/** Daily rates that central banks publish, from the free Frankfurter service. */
export async function fetchRates() {
  const res = await fetch('https://api.frankfurter.dev/v2/rates?base=USD', { signal: AbortSignal.timeout(10000) })
  if (!res.ok) throw new Error(`Rates failed (${res.status})`)
  const data = await res.json()
  return {
    version: RATES_VERSION,
    date: data.map((r) => r.date).sort().at(-1),
    fetchedAt: Date.now(),
    values: Object.fromEntries(data.map((r) => [r.quote, r.rate])),
  }
}
