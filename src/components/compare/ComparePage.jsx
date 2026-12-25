import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Columns3 } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import CollegeLogo from '../colleges/CollegeLogo.jsx'
import { ScoreBadge } from '../colleges/ScoreCheck.jsx'
import StatusBadge from '../colleges/StatusBadge.jsx'
import { Money } from '../colleges/CostPanel.jsx'
import { useRates } from '../shared/useRates.js'
import { estimateCost } from '../../utils/cost.js'
import EmptyState from '../shared/EmptyState.jsx'
import { daysUntil, formatDate } from '../../utils/dates.js'

const CATEGORY = { ambitious: 'Ambitious', target: 'Target', safe: 'Safe' }
const REQUIRED = { required: 'Required', optional: 'Optional', 'not-required': 'Not required' }
const usd = (n) => (n ? `$${Number(n).toLocaleString()}` : null)

function deadline(date) {
  if (!date) return null
  const days = daysUntil(date)
  return `${formatDate(date)}${days >= 0 ? ` (${days === 0 ? 'today' : `${days}d left`})` : ' (passed)'}`
}

function gre(c) {
  const parts = [REQUIRED[c.greRequired ?? 'required']]
  if (c.greRequired !== 'not-required' && c.greCutoffTotal) parts.push(`min. ${c.greCutoffTotal}`)
  if (c.greWaiverAvailable) parts.push('waiver available')
  return parts.join(', ')
}

function english(c) {
  const tests = c.englishTests ?? []
  if (tests.length === 0) return null
  return tests.map((t) => [t.type, t.required !== 'not-required' && t.cutoffScore].filter(Boolean).join(' ')).join(' / ')
}

function letters(c) {
  const sent = (c.lors ?? []).filter((l) => l.status === 'submitted').length
  return c.lorRequired ? `${sent} of ${c.lorRequired} submitted` : sent ? `${sent} submitted` : null
}

const ROWS = [
  ['Status',               (c) => <StatusBadge status={c.status} />],
  ['Category',             (c) => CATEGORY[c.category]],
  ['Program',              (c) => c.program],
  ['Location',             (c) => [c.city, c.state_, c.country].filter(Boolean).join(', ')],
  ['Ranking',              (c) => c.ranking && `#${c.ranking}`],
  ['Application deadline', (c) => deadline(c.applicationDeadline)],
  ['Document deadline',    (c) => deadline(c.documentDeadline)],
  ['Tuition per year',     (c) => usd(c.tuitionUSD)],
  ['Application fee',      (c) => usd(c.appFee)],
  ['Funding available',    (c) => (c.scholarshipAvailable ? 'Yes' : null)],
  ['GRE',                  gre],
  ['English test minimum', english],
  ['Your scores',          (c) => <ScoreBadge college={c} showUnknown fallback="—" />],
  ['Recommendations',      letters],
]

export default function ComparePage() {
  const { colleges, scholarships } = useStore()
  const rates = useRates()
  // Remember what was switched off, so newly added colleges show up by default
  const [hidden, setHidden] = useState(() => new Set())
  const shown = colleges.filter((c) => !hidden.has(c.id))

  const toggle = (id) =>
    setHidden((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const fees = shown.reduce((sum, c) => sum + (Number(c.appFee) || 0), 0)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Compare</h1>
          <div className="page-subtitle">
            Your colleges side by side
            {fees > 0 && ` · ${usd(fees)} in application fees for the ones shown`}
          </div>
        </div>
      </div>

      {colleges.length === 0 ? (
        <EmptyState
          icon={Columns3}
          title="Nothing to compare yet"
          description="Add a couple of colleges and they'll show up here."
          action={<Link className="btn btn-primary" to="/colleges">Go to colleges</Link>}
        />
      ) : (
        <>
          <div className="filter-bar" role="group" aria-label="Colleges to compare">
            {colleges.map((c) => (
              <button
                key={c.id}
                className={`filter-chip${hidden.has(c.id) ? '' : ' active'}`}
                aria-pressed={!hidden.has(c.id)}
                onClick={() => toggle(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
          {shown.length > 0 && (
            <div className="compare-wrap" tabIndex={0} role="region" aria-label="Comparison table">
              <table className="compare-table">
                <thead>
                  <tr>
                    <td />
                    {shown.map((c) => (
                      <th key={c.id} scope="col">
                        <Link to={`/colleges/${c.id}`}>
                          <CollegeLogo college={c} />
                          <span>{c.name}</span>
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {shown.map((c) => (
                        <td key={c.id}>{value(c) || <span className="text-xmuted">—</span>}</td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Estimated total cost</th>
                    {shown.map((c) => {
                      const cost = estimateCost(c, scholarships, rates)
                      return (
                        <td key={c.id}>
                          {cost ? <Money usd={cost.net} /> : <span className="text-xmuted">—</span>}
                          {cost && !cost.complete && <small className="own-currency">{cost.tuition ? 'without living costs' : 'without tuition'}</small>}
                        </td>
                      )
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
