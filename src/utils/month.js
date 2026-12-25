// Dates here are "YYYY-MM-DD" text, as everywhere in the app. The sums are done
// in UTC, so clock changes can't shift a day.

const DAY = 86400000
const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}
const format = (ms) => new Date(ms).toISOString().slice(0, 10)

export const addDays = (iso, days) => format(parse(iso) + days * DAY)

/** The same day in another month, or its last day if it has fewer. */
export function addMonths(iso, months) {
  const [y, m, d] = iso.split('-').map(Number)
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate()
  return format(Date.UTC(y, m - 1 + months, Math.min(d, last)))
}

/** 0 for Sunday to 6 for Saturday */
export const weekday = (iso) => new Date(parse(iso)).getUTCDay()

/** The weeks that cover a month, each as seven dates. */
export function monthWeeks(iso, firstDay = 0) {
  const first = `${iso.slice(0, 8)}01`
  let day = addDays(first, -((weekday(first) - firstDay + 7) % 7))
  const weeks = []
  do {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(day, i)))
    day = addDays(day, 7)
  } while (day.slice(0, 7) === first.slice(0, 7))
  return weeks
}

/** The day weeks start on where the reader is, 0 for Sunday. */
export function firstWeekday(language) {
  try {
    const locale = new Intl.Locale(language)
    return ((locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay ?? 7) % 7
  } catch {
    return 0
  }
}

/** Today where the reader is. */
export function today(now = new Date()) {
  const two = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}
