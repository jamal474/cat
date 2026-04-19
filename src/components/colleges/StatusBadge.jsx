import React from 'react'
import { GraduationCap } from 'lucide-react'

/**
 * StatusBadge — renders a pill badge for a college application status.
 * @param {string} status - one of: wishlist | considering | applying | applied | admitted | rejected | waitlisted
 */
export default function StatusBadge({ status, size = 'sm' }) {
  const labels = {
    wishlist:     'Wishlist',
    considering:  'Considering',
    applying:     'Applying',
    applied:      'Applied',
    admitted:     'Admitted',
    rejected:     'Rejected',
    waitlisted:   'Waitlisted',
  }

  const label = labels[status] ?? status ?? '—'
  const cls = `badge badge-${status ?? 'neutral'}`

  return <span className={cls}>{label}</span>
}
