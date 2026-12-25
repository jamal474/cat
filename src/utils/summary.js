import { STATUSES } from '../components/colleges/statuses.js'
import { formatDate } from './dates.js'
import { estimateCost, formatMoney, partial } from './cost.js'

/** Colleges grouped by status, furthest along first, for showing to someone else. */
const ORDER = ['admitted', 'waitlisted', 'applied', 'applying', 'considering', 'wishlist', 'rejected']

export function groupForSummary(colleges, { hideRejected = true } = {}) {
  return ORDER
    .filter((status) => !(hideRejected && status === 'rejected'))
    .map((status) => ({
      status,
      label: STATUSES.find((s) => s.value === status).label,
      colleges: colleges
        .filter((c) => (c.status ?? 'wishlist') === status)
        .sort((a, b) => (a.applicationDeadline || '9999').localeCompare(b.applicationDeadline || '9999')),
    }))
    .filter((group) => group.colleges.length > 0)
}

/** Plain text for a message or an email. */
export function summaryText(groups, { title, costs = true, scholarships = [], rates = {} }) {
  const lines = [title]
  groups.forEach((group) => {
    lines.push('', `${group.label} (${group.colleges.length})`)
    group.colleges.forEach((c) => {
      const cost = costs && estimateCost(c, scholarships, rates)
      const facts = [
        c.program,
        [c.city, c.country].filter(Boolean).join(', '),
        c.applicationDeadline && `due ${formatDate(c.applicationDeadline)}`,
        cost && `about ${formatMoney(cost.net)} in total${partial(cost)}`,
      ].filter(Boolean)
      lines.push(`- ${c.name}${facts.length ? `: ${facts.join('; ')}` : ''}`)
    })
  })
  return lines.join('\n')
}
