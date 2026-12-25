import countryToCurrency from 'country-to-currency'

const names = new Intl.DisplayNames(['en'], { type: 'currency' })

/** Every currency in use, by name: [{ code, name }] */
export const CURRENCIES = Intl.supportedValuesOf('currency')
  .map((code) => ({ code, name: names.of(code) }))
  .filter(({ code, name }) => name !== code)
  .sort((a, b) => a.name.localeCompare(b.name))

/** The country in Cloudflare's answer, such as "IN". '' if there isn't one. */
export const countryFromTrace = (text) => text.match(/^loc=([A-Z]{2})$/m)?.[1] ?? ''

/**
 * The country in the browser's language, such as "en-IN". Most browsers say
 * "en-US" wherever they are, so that only counts in an American time zone.
 */
export function countryFromBrowser(language = '', timeZone = '') {
  const country = language.match(/-([A-Z]{2})\b/)?.[1] ?? ''
  return country === 'US' && !/^(America|Pacific)\//.test(timeZone) ? '' : country
}

async function findCountry() {
  try {
    // Cloudflare, which serves sabo.sh, answers this itself. No other service
    // is asked, and on other hosts it simply finds nothing.
    const res = await fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(4000) })
    const country = res.ok ? countryFromTrace(await res.text()) : ''
    if (country) return country
  } catch { /* offline, or not on Cloudflare */ }
  return countryFromBrowser(navigator.language, Intl.DateTimeFormat().resolvedOptions().timeZone)
}

let guess = null

/** The currency where the visitor seems to be, or '' if that isn't clear. Asked once per visit. */
export function guessCurrency() {
  guess ??= findCountry().then((country) => countryToCurrency[country] ?? '')
  return guess
}
