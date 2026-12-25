import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, FileText, Printer, Share2 } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import CollegeLogo from '../colleges/CollegeLogo.jsx'
import { Money } from '../colleges/CostPanel.jsx'
import { Tick } from '../shared/BusyIcon.jsx'
import EmptyState from '../shared/EmptyState.jsx'
import { useRates } from '../shared/useRates.js'
import { progress } from '../../utils/checklist.js'
import { estimateCost, partial } from '../../utils/cost.js'
import { formatDate } from '../../utils/dates.js'
import { groupForSummary, summaryText } from '../../utils/summary.js'
import { showToast } from '../../utils/toast.js'
import { applyTheme, getTheme } from '../../utils/theme.js'

/** Paper is white, so print with the light theme and switch back afterwards. */
function usePrintInLight() {
  useEffect(() => {
    let previous = null
    const before = () => { previous ??= getTheme(); applyTheme('light') }
    const after = () => { if (previous) applyTheme(previous); previous = null }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      after()
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [])
}

export default function SummaryPage() {
  const { colleges, scholarships } = useStore()
  const rates = useRates()
  const [name, setName] = useState('')
  const [costs, setCosts] = useState(true)
  const [showRejected, setShowRejected] = useState(false)
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)
  usePrintInLight()

  const title = name.trim() ? `${name.trim()}'s college applications` : 'College applications'
  const groups = groupForSummary(colleges, { hideRejected: !showRejected })
  const text = () => summaryText(groups, { title, costs, scholarships, rates })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text())
      setMessage('')
      showToast({ text: 'Summary copied' })
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setMessage("Your browser didn't allow copying. Try Print instead.")
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title, text: text() })
    } catch { /* closed without sharing */ }
  }

  if (colleges.length === 0) {
    return (
      <EmptyState icon={FileText} title="Nothing to share yet" description="Add your colleges first, then come back to print or share a summary."
        action={<Link className="btn btn-primary" to="/colleges">Go to colleges</Link>} />
    )
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <div className="no-print">
        <div className="page-header">
          <div>
            <h1 className="page-title">Print or share</h1>
            <div className="page-subtitle">A summary for parents, a counsellor or a friend. Your notes, essays and scores are never included.</div>
          </div>
          <div className="page-actions">
            <button className="btn btn-primary" id="print-summary" onClick={() => window.print()}><Printer size={14} /> Print or save as PDF</button>
            <button className="btn btn-ghost" id="copy-summary" onClick={copy}>{copied ? <Tick /> : <Copy size={14} />} Copy as text</button>
            {navigator.share && <button className="btn btn-ghost" onClick={share}><Share2 size={14} /> Share</button>}
          </div>
        </div>
        {message && <div className="notice" role="status">{message}</div>}
        <div className="card panel summary-options">
          <input className="input" aria-label="Your name" placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
          <label><input type="checkbox" checked={costs} onChange={(e) => setCosts(e.target.checked)} /> Costs</label>
          <label><input type="checkbox" checked={showRejected} onChange={(e) => setShowRejected(e.target.checked)} /> Rejections</label>
        </div>
      </div>

      <article className="card summary">
        <h2>{title}</h2>
        <p className="text-muted">{new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
        {groups.map((group) => (
          <section key={group.status}>
            <h3><span className="legend-dot" style={{ background: `var(--s-${group.status})` }} /> {group.label} ({group.colleges.length})</h3>
            {group.colleges.map((c) => {
              const cost = costs && estimateCost(c, scholarships, rates)
              const { done, total } = progress(c)
              return (
                <div className="summary__row" key={c.id}>
                  <CollegeLogo college={c} />
                  <div>
                    <strong>{c.name}</strong>
                    <span>{[c.program, [c.city, c.state_, c.country].filter(Boolean).join(', ')].filter(Boolean).join(' · ')}</span>
                  </div>
                  <div className="summary__facts">
                    {c.applicationDeadline && <span>Due {formatDate(c.applicationDeadline)}</span>}
                    {['considering', 'applying'].includes(group.status) && <span>{done} of {total} steps done</span>}
                    {cost && <span><Money usd={cost.net} />{partial(cost)}</span>}
                  </div>
                </div>
              )
            })}
          </section>
        ))}
        {costs && <p className="field-hint">Costs are estimates for the whole degree, after confirmed scholarships and funding.</p>}
      </article>
    </div>
  )
}
