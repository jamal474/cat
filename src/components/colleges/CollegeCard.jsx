import React from 'react'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, DollarSign, Pencil, Trash2, Trophy } from 'lucide-react'
import CollegeLogo from './CollegeLogo.jsx'
import { ProgressBar } from './Checklist.jsx'
import { ScoreBadge } from './ScoreCheck.jsx'
import StatusBadge from './StatusBadge.jsx'
import { formatDate, daysUntil } from '../../utils/dates.js'
import { progress } from '../../utils/checklist.js'

const CATEGORY_META = {
  ambitious: { label: 'Ambitious', color: 'var(--c-ambitious)' },
  target:    { label: 'Target',    color: 'var(--c-target)' },
  safe:      { label: 'Safe',      color: 'var(--c-safe)' },
}

function DeadlineChip({ date }) {
  if (!date) return null
  const days = daysUntil(date)
  let cls = 'chip'
  let label = formatDate(date)
  if (days < 0) {
    cls += ' chip-ok'
    label = 'Passed'
  } else if (days === 0) {
    cls += ' chip-urgent'
    label = 'Today!'
  } else if (days <= 7) {
    cls += ' chip-urgent'
    label = `${days}d left`
  } else if (days <= 30) {
    cls += ' chip-soon'
    label = `${days}d left`
  }
  return <span className={cls}><Calendar size={10} />{label}</span>
}

export default function CollegeCard({ college, onEdit, onDelete }) {
  const { id, name, city, state_, country, program, status, category, ranking, applicationDeadline, tuitionUSD, appFee, specializations } = college

  const { done, total } = progress(college)

  const stopProp = (fn) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    fn()
  }

  return (
    <Link to={`/colleges/${id}`} className="college-card" id={`college-card-${id}`} data-glide={id}>
      <div className="college-card__header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flex: 1, minWidth: 0 }}>
          <CollegeLogo college={college} />
          {ranking && (
            <span
              title="University ranking"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.02em',
                color: 'var(--accent)',
                background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                border: '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
                borderRadius: 5,
                padding: '2px 6px',
                flexShrink: 0,
              }}
            >
              <Trophy size={9} />
              #{ranking}
            </span>
          )}
          <div className="college-card__name">{name}</div>
        </div>
        <div className="college-card__actions">
          <button
            className="btn-icon btn-icon-ghost"
            title="Edit"
            id={`edit-college-${id}`}
            onClick={stopProp(onEdit)}
          >
            <Pencil size={13} />
          </button>
          <button
            className="btn-icon btn-icon-ghost"
            title="Delete"
            id={`delete-college-${id}`}
            onClick={stopProp(onDelete)}
            style={{ color: 'var(--danger)' }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div className="college-card__program">{program || 'No program set'}</div>

      {specializations && specializations.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10, marginTop: -4 }}>
          {specializations.map((spec, i) => (
            <span
              key={i}
              title={spec.name}
              style={{
                fontSize: 10,
                fontWeight: 600,
                color: 'var(--accent)',
                background: 'color-mix(in srgb, var(--accent) 11%, transparent)',
                border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)',
                borderRadius: 5,
                padding: '2px 7px',
                maxWidth: 160,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                letterSpacing: '0.01em',
              }}
            >
              {spec.name}
            </span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
        <StatusBadge status={status} />
        {category && CATEGORY_META[category] && (
          <span
            className="badge"
            style={{
              background: `color-mix(in srgb, ${CATEGORY_META[category].color} 13%, transparent)`,
              color: CATEGORY_META[category].color,
            }}
          >
            {CATEGORY_META[category].label}
          </span>
        )}
        <ScoreBadge college={college} />
      </div>

      <div className="college-card__meta">
        {(city || state_ || country) && (
          <div className="college-card__row">
            <MapPin size={11} />
            <span>{[city, state_, country].filter(Boolean).join(', ')}</span>
          </div>
        )}
        {applicationDeadline && (
          <div className="college-card__row">
            <Calendar size={11} />
            <span>Application: </span>
            <DeadlineChip date={applicationDeadline} />
          </div>
        )}
        {tuitionUSD && (
          <div className="college-card__row">
            <DollarSign size={11} />
            <span>Tuition: ${Number(tuitionUSD).toLocaleString()} / yr</span>
          </div>
        )}
        {appFee && (
          <div className="college-card__row">
            <DollarSign size={11} />
            <span>App Fee: ${Number(appFee)}</span>
          </div>
        )}
      </div>

      <div className="college-card__progress">
        <ProgressBar done={done} total={total} />
        <span>{done}/{total} done</span>
      </div>
    </Link>
  )
}
