import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import {
  formatDate,
  daysUntil,
  monthKey,
  formatMonthKey,
  dayOfMonth,
  shortMonth,
} from '../../utils/dates.js'
import StatusBadge from '../colleges/StatusBadge.jsx'
import EmptyState from '../shared/EmptyState.jsx'

const EVENT_TYPES = [
  { value: 'all',           label: 'All Events' },
  { value: 'Application',   label: 'Application' },
  { value: 'Document',      label: 'Document' },
  { value: 'Interview',     label: 'Interview' },
  { value: 'Decision',      label: 'Decision' },
  { value: 'Scholarship',   label: 'Scholarship' },
  { value: 'Custom',        label: 'Custom' },
]

const EVENT_COLORS = {
  Application: '#60a5fa',
  Document:    '#fbbf24',
  Interview:   '#a78bfa',
  Decision:    '#34d399',
  Scholarship: '#fb923c',
  Custom:      '#f472b6',
}

export default function Timeline() {
  const { colleges, scholarships } = useStore()
  const [typeFilter, setType] = useState('all')
  const [showPast, setShowPast] = useState(false)

  // ── Build flat list of events ──────────────────────────────────
  const events = []

  colleges.forEach((c) => {
    const fields = [
      { date: c.applicationDeadline, type: 'Application', label: 'Application Deadline' },
      { date: c.documentDeadline,    type: 'Document',    label: 'Document Deadline' },
      { date: c.interviewDate,       type: 'Interview',   label: 'Interview' },
      { date: c.decisionDate,        type: 'Decision',    label: 'Decision Date' },
    ]
    fields.forEach(({ date, type, label }) => {
      if (!date) return
      events.push({
        id:      `${c.id}-${type}`,
        date,
        type,
        label,
        entity:  c.name,
        program: c.program,
        status:  c.status,
        href:    `/colleges/${c.id}`,
        isPast:  daysUntil(date) < 0,
      })
    })

    // Custom milestones added from the college page
    ;(c.customEvents ?? []).forEach((ev) => {
      if (!ev.date) return
      events.push({
        id:      `${c.id}-custom-${ev.id}`,
        date:    ev.date,
        type:    'Custom',
        label:   ev.label,
        entity:  c.name,
        program: c.program,
        status:  c.status,
        href:    `/colleges/${c.id}`,
        isPast:  daysUntil(ev.date) < 0,
      })
    })
  })

  scholarships.forEach((s) => {
    if (!s.deadline) return
    events.push({
      id:      `${s.id}-scholarship`,
      date:    s.deadline,
      type:    'Scholarship',
      label:   'Scholarship Deadline',
      entity:  s.name,
      program: s.amount ? `$${Number(s.amount).toLocaleString()}` : '',
      status:  s.status,
      href:    `/scholarships/${s.id}`,
      isPast:  daysUntil(s.deadline) < 0,
    })
  })

  // ── Filter ─────────────────────────────────────────────────────
  const filtered = events
    .filter((e) => typeFilter === 'all' || e.type === typeFilter)
    .filter((e) => showPast || !e.isPast)
    .sort((a, b) => a.date.localeCompare(b.date))

  // ── Group by month ─────────────────────────────────────────────
  const groups = {}
  filtered.forEach((e) => {
    const key = monthKey(e.date)
    if (!groups[key]) groups[key] = []
    groups[key].push(e)
  })

  const months = Object.keys(groups).sort()

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Timeline</h1>
          <div className="page-subtitle">
            All important dates across your colleges and scholarships
          </div>
        </div>
        <div className="page-actions">
          <label
            className="flex items-center gap-2 pointer"
            style={{ fontSize: 13, color: 'var(--text-secondary)' }}
          >
            <input
              id="show-past-toggle"
              type="checkbox"
              checked={showPast}
              onChange={(e) => setShowPast(e.target.checked)}
              style={{ accentColor: 'var(--accent)' }}
            />
            Show past dates
          </label>
        </div>
      </div>

      {/* Event type filters */}
      <div className="filter-bar">
        {EVENT_TYPES.map((t) => (
          <button
            key={t.value}
            id={`timeline-filter-${t.value}`}
            className={`filter-chip${typeFilter === t.value ? ' active' : ''}`}
            onClick={() => setType(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Timeline */}
      {months.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events found"
          description={
            events.length === 0
              ? 'Add colleges and scholarships with deadlines to populate the timeline.'
              : 'Try showing past dates or changing the filter.'
          }
        />
      ) : (
        <div className="timeline">
          {months.map((mk) => (
            <div key={mk} className="timeline-month">
              <div className="timeline-month-label">
                {formatMonthKey(mk)}
              </div>
              <div className="timeline-events">
                {groups[mk].map((ev) => (
                  <Link
                    key={ev.id}
                    to={ev.href}
                    className={`timeline-event${ev.isPast ? ' past' : ''}`}
                    id={`timeline-event-${ev.id}`}
                  >
                    {/* Date block */}
                    <div className="timeline-event__date-block">
                      <div className="timeline-event__day">{dayOfMonth(ev.date)}</div>
                      <div className="timeline-event__mon">{shortMonth(ev.date)}</div>
                    </div>

                    {/* Body */}
                    <div className="timeline-event__body">
                      <div className="timeline-event__college">{ev.entity}</div>
                      <div className="timeline-event__type">
                        <span
                          style={{
                            display: 'inline-block',
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: EVENT_COLORS[ev.type] ?? 'var(--text-muted)',
                            marginRight: 5,
                          }}
                        />
                        {ev.label}
                        {ev.program && (
                          <span style={{ marginLeft: 6, color: 'var(--text-muted)' }}>
                            · {ev.program}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right */}
                    <div className="timeline-event__right">
                      {ev.status && ev.type !== 'Scholarship' && (
                        <StatusBadge status={ev.status} />
                      )}
                      {ev.type === 'Scholarship' && ev.status && (
                        <span className={`badge badge-${ev.status}`}>
                          {ev.status.charAt(0).toUpperCase() + ev.status.slice(1)}
                        </span>
                      )}
                      {(() => {
                        const d = daysUntil(ev.date)
                        if (d === null || ev.isPast) return null
                        return (
                          <span
                            className="chip"
                            style={
                              d <= 7
                                ? { background: 'var(--danger-subtle)', color: 'var(--danger)' }
                                : d <= 30
                                ? { background: 'var(--warning-subtle)', color: 'var(--warning)' }
                                : {}
                            }
                          >
                            {d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `${d}d`}
                          </span>
                        )
                      })()}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
