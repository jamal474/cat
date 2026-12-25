import React from 'react'
import { Link } from 'react-router-dom'
import { Check, Minus, X } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import { compareScores } from '../../utils/scores.js'

const LABEL = { meets: 'Meets minimums', below: 'Below a minimum', unknown: 'Score missing' }
const TONE = { meets: 'chip-ok', below: 'chip-urgent', unknown: '' }

/** Small label for cards and tables. Says nothing until there is an answer. */
export function ScoreBadge({ college, showUnknown = false, fallback = null }) {
  const { profile } = useStore()
  const { status } = compareScores(college, profile)
  if (!status || (status === 'unknown' && !showUnknown)) return fallback
  return <span className={`chip ${TONE[status]}`}>{LABEL[status]}</span>
}

export default function ScoreCheck({ college }) {
  const { profile } = useStore()
  const { status, checks } = compareScores(college, profile)
  if (!status) return null
  return (
    <div className="score-check">
      <ScoreBadge college={college} showUnknown />
      <ul>
        {checks.map((c) => (
          <li key={c.label}>
            {c.ok === null ? <Minus size={11} /> : c.ok ? <Check size={11} color="var(--success)" /> : <X size={11} color="var(--danger)" />}
            <span>{c.label}</span>
            <strong>{c.have ?? '–'} / {c.need}</strong>
          </li>
        ))}
      </ul>
      <Link to="/profile">{status === 'unknown' ? 'Add your scores' : 'Edit your scores'}</Link>
    </div>
  )
}
