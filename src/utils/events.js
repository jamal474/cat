import { daysUntil } from './dates.js'

const CURRENCY = { INR: '₹', EUR: '€', GBP: '£' }

/** Every dated item across colleges and scholarships, earliest first. */
export function collectEvents(colleges, scholarships) {
  const events = []

  colleges.forEach((c) => {
    const base = {
      entity: c.name,
      program: c.program,
      status: c.status,
      href: `/colleges/${c.id}`,
    }
    const fields = [
      { date: c.applicationDeadline, type: 'Application', label: 'Application Deadline' },
      { date: c.documentDeadline,    type: 'Document',    label: 'Document Deadline' },
      { date: c.interviewDate,       type: 'Interview',   label: 'Interview' },
      { date: c.decisionDate,        type: 'Decision',    label: 'Decision Date' },
    ]
    fields.forEach((f) => {
      if (f.date) events.push({ ...base, ...f, id: `${c.id}-${f.type}` })
    })

    // Offers only matter while the college is still an option
    if (c.offer?.depositDeadline && c.status === 'admitted') {
      events.push({
        ...base, date: c.offer.depositDeadline, type: 'Decision', label: 'Accept offer and pay deposit', id: `${c.id}-deposit`,
      })
    }

    // Milestones added on the college page
    ;(c.customEvents ?? []).forEach((ev) => {
      if (!ev.date) return
      events.push({
        ...base, date: ev.date, type: 'Custom', label: ev.label, id: `${c.id}-custom-${ev.id}`,
      })
    })
  })

  scholarships.forEach((s) => {
    if (!s.deadline) return
    events.push({
      id: `${s.id}-scholarship`,
      date: s.deadline,
      type: 'Scholarship',
      label: 'Scholarship Deadline',
      entity: s.name,
      program: s.amount ? `${CURRENCY[s.currency] ?? '$'}${Number(s.amount).toLocaleString()}` : '',
      status: s.status,
      href: `/scholarships/${s.id}`,
    })
  })

  return events
    .map((e) => ({ ...e, days: daysUntil(e.date), isPast: daysUntil(e.date) < 0 }))
    .sort((a, b) => a.date.localeCompare(b.date))
}
