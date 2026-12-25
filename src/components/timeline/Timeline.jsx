import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CalendarPlus } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import {
  daysUntil,
  monthKey,
  formatMonthKey,
  dayOfMonth,
  shortMonth,
} from '../../utils/dates.js'
import { collectEvents } from '../../utils/events.js'
import { toICS } from '../../utils/calendar.js'
import { downloadFile } from '../../utils/download.js'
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
  Application: 'var(--s-applying)',
  Document:    'var(--s-considering)',
  Interview:   'var(--s-applied)',
  Decision:    'var(--s-admitted)',
  Scholarship: 'var(--s-waitlisted)',
  Custom:      'var(--c-ambitious)',
}

export default function Timeline() {
  const { colleges, scholarships } = useStore()
  const [typeFilter, setType] = useState('all')
  const [showPast, setShowPast] = useState(false)

  const events = collectEvents(colleges, scholarships)
  const upcoming = events.filter((e) => !e.isPast)

  // ── Filter ─────────────────────────────────────────────────────
  const filtered = events
    .filter((e) => typeFilter === 'all' || e.type === typeFilter)
    .filter((e) => showPast || !e.isPast)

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
          <button
            className="btn btn-ghost btn-sm"
            id="export-calendar"
            disabled={upcoming.length === 0}
            title="Download your upcoming dates for Google Calendar, Apple Calendar or Outlook"
            onClick={() => downloadFile('college-deadlines.ics', toICS(upcoming), 'text/calendar')}
          >
            <CalendarPlus size={13} /> Add to calendar
          </button>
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
