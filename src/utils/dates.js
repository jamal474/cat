/**
 * Date utility helpers
 */

/**
 * Format a date string (YYYY-MM-DD) to a readable format.
 */
export function formatDate(dateStr, opts) {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...opts,
    })
  } catch {
    return dateStr
  }
}

/**
 * Returns  number of days until a given date string.
 * Negative = past.
 */
export function daysUntil(dateStr) {
  if (!dateStr) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr + 'T00:00:00')
  target.setHours(0, 0, 0, 0)
  return Math.round((target - today) / 86400000)
}

/**
 * Get the month/year key for a date string, e.g. "2025-12"
 */
export function monthKey(dateStr) {
  if (!dateStr) return null
  return dateStr.slice(0, 7)
}

/**
 * Format a month key like "2025-12" → "December 2025"
 */
export function formatMonthKey(key) {
  if (!key) return ''
  const [year, month] = key.split('-')
  const d = new Date(Number(year), Number(month) - 1, 1)
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

/**
 * Short day + month, e.g. "Dec 15"
 */
export function shortDate(dateStr) {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return dateStr
  }
}

export function dayOfMonth(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.getDate()
}

export function shortMonth(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short' })
}
