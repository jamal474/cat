import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  GraduationCap, Calendar, Award, TrendingUp,
  AlertCircle, CheckCircle2, Clock,
} from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import { downloadBackup, needsBackup } from '../../utils/backup.js'
import { nextSteps } from '../../utils/checklist.js'
import { collectEvents } from '../../utils/events.js'
import { showToast } from '../../utils/toast.js'
import { useSync } from '../../sync/SyncContext.jsx'
import CollegeLogo from '../colleges/CollegeLogo.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import RollingNumber from '../shared/RollingNumber.jsx'
import { useGlide } from '../shared/motion.js'
import StatusBadge from '../colleges/StatusBadge.jsx'

const STATUS_COLORS = {
  wishlist:    'var(--s-wishlist)',
  considering: 'var(--s-considering)',
  applying:    'var(--s-applying)',
  applied:     'var(--s-applied)',
  admitted:    'var(--s-admitted)',
  rejected:    'var(--s-rejected)',
  waitlisted:  'var(--s-waitlisted)',
}

function StatCard({ icon: Icon, iconBg, iconColor, value, label, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-card__icon" style={{ background: iconBg }}>
        <Icon size={18} color={iconColor} />
      </div>
      <div className="stat-card__value"><RollingNumber id={label} value={value} /></div>
      <div className="stat-card__label">{label}</div>
      {sub && <div className="stat-card__sub">{sub}</div>}
    </div>
  )
}

export default function Dashboard() {
  const store = useStore()
  const { connected } = useSync()
  const { colleges, scholarships, updateCollege, addSampleData, removeSampleData, withUndo, markBackedUp, snoozeBackup } = store
  const [confirmOpen, setConfirmOpen] = useState(false)
  const isEmpty = colleges.length + scholarships.length === 0
  const hasSample = [...colleges, ...scholarships].some((item) => item.sample)

  // ── Stats ──────────────────────────────────────────────────────
  const totalColleges = colleges.length
  const admitted      = colleges.filter((c) => c.status === 'admitted').length
  const applied       = colleges.filter((c) => c.status === 'applied').length
  const considering   = colleges.filter((c) => c.status === 'considering').length

  // Next 60 days, including milestones added on a college page
  const upcoming = collectEvents(colleges, scholarships).filter((e) => e.days >= 0 && e.days <= 60)

  // A step you tick stays a moment, so you can see it happen
  const steps = nextSteps(colleges).slice(0, 5)
  const [ticked, setTicked] = useState(null) // { steps, keys }
  const shownSteps = ticked?.steps ?? steps
  const { list } = useGlide()
  const stepKey = ({ college, item }) => `${college.id}-${item.key}`
  useEffect(() => {
    if (!ticked) return
    const timer = setTimeout(() => setTicked(null), 700)
    return () => clearTimeout(timer)
  }, [ticked])
  const toggleStep = (step, done) => {
    updateCollege(step.college.id, step.item.patch(done))
    const keys = (ticked?.keys ?? []).filter((k) => k !== stepKey(step))
    setTicked({ steps: shownSteps, keys: done ? [...keys, stepKey(step)] : keys })
  }

  // ── Status distribution ────────────────────────────────────────
  const statusCounts = {}
  colleges.forEach((c) => {
    statusCounts[c.status] = (statusCounts[c.status] ?? 0) + 1
  })

  // Total scholarship potential
  const totalScholarship = scholarships.reduce((sum, s) => {
    const amt = parseFloat(s.amount ?? 0)
    return sum + (isNaN(amt) ? 0 : amt)
  }, 0)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <div className="page-subtitle">
            Good luck with your applications! 🎓
          </div>
        </div>
      </div>

      {isEmpty && (
        <div className="card welcome">
          <h2>Keep every application in one place</h2>
          <p>
            CAT is a free College Application Tracker. Search for a college and its details are filled in for you. Then track deadlines,
            requirements, scholarships and notes. There is no account: what you add stays in this browser, or syncs through your own Google Drive if you choose.
          </p>
          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            <Link to="/colleges" className="btn btn-primary">Add your first college</Link>
            <button className="btn btn-ghost" id="load-sample" onClick={addSampleData}>Look around with example data</button>
            <Link to="/import" className="btn btn-ghost">Import a spreadsheet</Link>
            <Link to="/settings" className="btn btn-ghost">Restore a backup</Link>
          </div>
          <p className="welcome__links"><Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link></p>
        </div>
      )}

      {!connected && needsBackup(store) && (
        <div className="notice" id="backup-reminder">
          <span>
            {store.lastBackupAt ? "It's been over a month since your last backup." : "You haven't saved a backup yet."}{' '}
            Your data is only in this browser, so clearing it would delete everything.
          </span>
          <span className="flex gap-2">
            <button className="btn btn-primary btn-sm" onClick={() => { downloadBackup(store); markBackedUp(); showToast({ text: 'Backup saved to your downloads' }) }}>Download backup</button>
            <button className="btn btn-ghost btn-sm" onClick={snoozeBackup}>Remind me in a week</button>
          </span>
        </div>
      )}

      {hasSample && (
        <div className="notice">
          <span>You&apos;re looking at example data. The dates and costs are made up.</span>
          <button className="btn btn-ghost btn-sm" id="remove-sample" onClick={() => setConfirmOpen(true)}>Remove examples</button>
        </div>
      )}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Remove the examples?"
        description="Removes the example colleges and scholarship, along with any changes you made to them. Anything you added yourself stays."
        confirmLabel="Remove examples"
        onConfirm={() => withUndo('Removed the examples', removeSampleData)}
      />

      {/* ── Stat cards ─────────────────────────────────────────── */}
      <div className="dashboard-grid">
        <StatCard
          icon={GraduationCap}
          iconBg="var(--accent-subtle)"
          iconColor="var(--accent)"
          value={totalColleges}
          label="Colleges Tracked"
          sub={`${considering} under consideration`}
        />
        <StatCard
          icon={TrendingUp}
          iconBg="rgba(139,92,246,0.12)"
          iconColor="var(--s-applied)"
          value={applied}
          label="Applied"
          sub={`${admitted} admitted so far`}
        />
        <StatCard
          icon={Award}
          iconBg="rgba(245,158,11,0.12)"
          iconColor="var(--warning)"
          value={scholarships.length}
          label="Scholarships Tracked"
          sub={totalScholarship > 0 ? `$${totalScholarship.toLocaleString()} potential` : 'None tracked yet'}
        />
        <StatCard
          icon={Calendar}
          iconBg="rgba(59,130,246,0.12)"
          iconColor="var(--info)"
          value={upcoming.length}
          label="Upcoming Deadlines"
          sub="Next 60 days"
        />
      </div>

      {/* ── Status distribution + upcoming ─────────────────────── */}
      <div className="dashboard-two-col">

        {/* Status breakdown */}
        <div>
          <div className="section-title">Application Status Breakdown</div>
          {colleges.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '32px 20px', color: 'var(--text-muted)' }}>
              No colleges added yet.{' '}
              <Link to="/colleges" style={{ color: 'var(--accent)' }}>
                Add your first →
              </Link>
            </div>
          ) : (
            <div className="status-bar-wrap">
              {/* Bar */}
              <div className="status-bar">
                {Object.entries(statusCounts).map(([s, count]) => (
                  <div
                    key={s}
                    className="status-bar-seg"
                    style={{
                      flex: count,
                      background: STATUS_COLORS[s] ?? 'var(--border)',
                    }}
                    title={`${s}: ${count}`}
                  />
                ))}
              </div>
              {/* Legend */}
              <div className="status-bar-legend">
                {Object.entries(statusCounts).map(([s, count]) => (
                  <div key={s} className="legend-item">
                    <div
                      className="legend-dot"
                      style={{ background: STATUS_COLORS[s] ?? 'var(--border)' }}
                    />
                    <span style={{ textTransform: 'capitalize' }}>{s}</span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: 2 }}>
                      ({count})
                    </span>
                  </div>
                ))}
              </div>

              {/* Per-college list */}
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 5 }}>
                {colleges.slice(0, 6).map((c) => (
                  <Link
                    key={c.id}
                    to={`/colleges/${c.id}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <div className="upcoming-item">
                      <div className="flex items-center gap-2">
                        <CollegeLogo college={c} />
                        <div>
                          <div className="upcoming-item__name">{c.name}</div>
                          <div className="upcoming-item__sub">{c.program || 'No program'}</div>
                        </div>
                      </div>
                      <StatusBadge status={c.status} />
                    </div>
                  </Link>
                ))}
                {colleges.length > 6 && (
                  <Link
                    to="/colleges"
                    style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', padding: '6px 2px' }}
                  >
                    View all {colleges.length} colleges →
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Next steps and upcoming events */}
        <div>
          {shownSteps.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <div className="section-title">What to do next</div>
              <div className="upcoming-list glide-list" ref={list}>
                {shownSteps.map((step) => {
                  const { college, item } = step
                  const done = !!ticked?.keys.includes(stepKey(step))
                  return (
                    <div key={stepKey(step)} data-glide={stepKey(step)} className={`upcoming-item step${done ? ' done' : ''}`}>
                      {item.patch && (
                        <input type="checkbox" aria-label={`${item.label}, ${college.name}`} checked={done} onChange={(e) => toggleStep(step, e.target.checked)} />
                      )}
                      <Link to={`/colleges/${college.id}`} className="flex items-center gap-2">
                        <CollegeLogo college={college} />
                        <span>
                          <span className="upcoming-item__name"><span className="strike">{item.label}</span></span>
                          <span className="upcoming-item__sub">{college.name}{item.detail && ` · ${item.detail}`}</span>
                        </span>
                      </Link>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          <div className="section-title">Upcoming Deadlines</div>
          {upcoming.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '32px 20px', color: 'var(--text-muted)' }}>
              No upcoming deadlines in the next 60 days.
            </div>
          ) : (
            <div className="upcoming-list">
              {upcoming.slice(0, 8).map((ev) => {
                const isUrgent = ev.days <= 7
                const isSoon   = ev.days <= 30 && !isUrgent
                return (
                  <Link key={ev.id} to={ev.href} style={{ textDecoration: 'none' }}>
                    <div className="upcoming-item">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {isUrgent ? (
                          <AlertCircle size={14} color="var(--danger)" />
                        ) : isSoon ? (
                          <Clock size={14} color="var(--warning)" />
                        ) : (
                          <CheckCircle2 size={14} color="var(--text-muted)" />
                        )}
                        <div>
                          <div className="upcoming-item__name">{ev.entity}</div>
                          <div className="upcoming-item__sub">{ev.label}</div>
                        </div>
                      </div>
                      <div
                        className="upcoming-item__date"
                        style={{
                          color: isUrgent
                            ? 'var(--danger)'
                            : isSoon
                            ? 'var(--warning)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {ev.days === 0
                          ? 'Today'
                          : ev.days === 1
                          ? 'Tomorrow'
                          : `${ev.days}d`}
                      </div>
                    </div>
                  </Link>
                )
              })}
              {upcoming.length > 8 && (
                <Link
                  to="/timeline"
                  style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', padding: '6px 2px' }}
                >
                  View full timeline →
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
