import React, { useState } from 'react'
import { Calendar, Plus, Trash2, X } from 'lucide-react'
import { daysUntil, monthKey, formatMonthKey, dayOfMonth, shortMonth } from '../../utils/dates.js'

const EVENT_COLORS = {
  Application: 'var(--s-applying)',
  Document:    'var(--s-considering)',
  Interview:   'var(--s-applied)',
  Decision:    'var(--s-admitted)',
  Custom:      'var(--s-waitlisted)',
}

// ── Add-event mini dialog ───────────────────────────────────────────
function AddEventDialog({ onAdd, onClose }) {
  const [label, setLabel] = useState('')
  const [date,  setDate]  = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!label.trim() || !date) return
    onAdd({ label: label.trim(), date })
    onClose()
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(4px)',
      }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{
          background: 'var(--bg-overlay)',
          border: '1px solid var(--border-hover)',
          borderRadius: 14,
          padding: '24px 28px',
          width: 360,
          boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          animation: 'dialog-pop 0.18s ease-out',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
            Add Timeline Event
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Label */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
              Event Name
            </label>
            <input
              autoFocus
              className="input"
              placeholder="e.g. Campus Visit, Financial Aid Form…"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          {/* Date */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
              Date
            </label>
            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!label.trim() || !date}
            >
              <Plus size={14} /> Add Event
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main CollegeTimeline component ──────────────────────────────────
export default function CollegeTimeline({ college, onUpdate }) {
  const [showPast,    setShowPast]    = useState(false)
  const [addOpen,     setAddOpen]     = useState(false)

  const {
    applicationDeadline, documentDeadline,
    interviewDate, decisionDate,
    customEvents = [],
  } = college

  // Build event list
  const allEvents = []

  const standard = [
    { date: applicationDeadline, type: 'Application', label: 'Application Deadline' },
    { date: documentDeadline,    type: 'Document',    label: 'Document Deadline'    },
    { date: interviewDate,       type: 'Interview',   label: 'Interview'            },
    { date: decisionDate,        type: 'Decision',    label: 'Decision Date'        },
  ]

  standard.forEach(({ date, type, label }) => {
    if (!date) return
    allEvents.push({ id: type, date, type, label, isCustom: false, isPast: daysUntil(date) < 0 })
  })

  customEvents.forEach((ev) => {
    allEvents.push({ ...ev, type: 'Custom', isCustom: true, isPast: daysUntil(ev.date) < 0 })
  })

  // Filter & sort
  const filtered = allEvents
    .filter((e) => showPast || !e.isPast)
    .sort((a, b) => a.date.localeCompare(b.date))

  // Group by month
  const groups = {}
  filtered.forEach((e) => {
    const key = monthKey(e.date)
    if (!groups[key]) groups[key] = []
    groups[key].push(e)
  })
  const months = Object.keys(groups).sort()

  // Handlers
  const handleAddEvent = ({ label, date }) => {
    const next = [
      ...customEvents,
      { id: crypto.randomUUID(), label, date },
    ]
    onUpdate({ customEvents: next })
  }

  const handleRemoveEvent = (evId) => {
    onUpdate({ customEvents: customEvents.filter((e) => e.id !== evId) })
  }

  const hasAnyDates = allEvents.length > 0

  return (
    <div style={{ marginTop: 40 }}>
      {/* Section header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 18,
        paddingBottom: 14,
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Calendar size={15} color="var(--accent)" />
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
            College Timeline
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {allEvents.length} event{allEvents.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Show past toggle */}
          <label
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <input
              type="checkbox"
              checked={showPast}
              onChange={(e) => setShowPast(e.target.checked)}
              style={{ accentColor: 'var(--accent)', width: 13, height: 13 }}
            />
            Show past
          </label>

          {/* Add event button */}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setAddOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 5 }}
          >
            <Plus size={13} />
            Add Event
          </button>
        </div>
      </div>

      {/* Timeline body */}
      {!hasAnyDates ? (
        <div style={{
          textAlign: 'center',
          padding: '32px 20px',
          color: 'var(--text-muted)',
          fontSize: 13,
          background: 'var(--bg-elevated)',
          borderRadius: 10,
          border: '1px dashed var(--border)',
        }}>
          <Calendar size={28} style={{ opacity: 0.3, marginBottom: 10 }} />
          <div style={{ fontWeight: 600 }}>No dates set yet</div>
          <div style={{ fontSize: 12, marginTop: 4, color: 'var(--text-muted)' }}>
            Add dates in the college form, or use "+ Add Event" for custom milestones.
          </div>
        </div>
      ) : months.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '24px 20px',
          color: 'var(--text-muted)',
          fontSize: 13,
        }}>
          All dates are in the past.{' '}
          <button type="button" onClick={() => setShowPast(true)} style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            Show past dates
          </button>
        </div>
      ) : (
        <div className="timeline">
          {months.map((mk) => (
            <div key={mk} className="timeline-month">
              <div className="timeline-month-label">{formatMonthKey(mk)}</div>
              <div className="timeline-events">
                {groups[mk].map((ev) => (
                  <div
                    key={ev.id}
                    className={`timeline-event${ev.isPast ? ' past' : ''}`}
                    style={{ cursor: 'default' }}
                  >
                    {/* Date block */}
                    <div className="timeline-event__date-block">
                      <div className="timeline-event__day">{dayOfMonth(ev.date)}</div>
                      <div className="timeline-event__mon">{shortMonth(ev.date)}</div>
                    </div>

                    {/* Body */}
                    <div className="timeline-event__body">
                      <div className="timeline-event__college" style={{ fontSize: 13 }}>
                        {ev.label}
                      </div>
                      <div className="timeline-event__type">
                        <span style={{
                          display: 'inline-block',
                          width: 6, height: 6,
                          borderRadius: '50%',
                          background: EVENT_COLORS[ev.type] ?? 'var(--text-muted)',
                          marginRight: 5,
                        }} />
                        {ev.type === 'Custom' ? 'Custom Milestone' : ev.type}
                      </div>
                    </div>

                    {/* Right: countdown chip + delete for custom */}
                    <div className="timeline-event__right">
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
                      {ev.isCustom && (
                        <button
                          type="button"
                          title="Remove event"
                          onClick={() => handleRemoveEvent(ev.id)}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: 'var(--text-muted)', padding: 4, borderRadius: 4,
                            transition: 'color 0.12s',
                            lineHeight: 1,
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
                          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add event dialog */}
      {addOpen && (
        <AddEventDialog
          onAdd={handleAddEvent}
          onClose={() => setAddOpen(false)}
        />
      )}
    </div>
  )
}
