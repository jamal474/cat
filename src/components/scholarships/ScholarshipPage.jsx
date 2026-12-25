import React, { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
ExternalLink, Pencil, Trash2,
  Calendar, DollarSign, Award,
  CheckCircle2, RefreshCw, LayoutList,
} from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import ScholarshipForm from './ScholarshipForm.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import RichEditor from '../shared/RichEditor.jsx'
import { formatDate, daysUntil } from '../../utils/dates.js'

const STATUS_COLORS = {
  open:    { bg: 'rgba(16,185,129,0.12)', color: 'var(--s-admitted)' },
  applied: { bg: 'rgba(139,92,246,0.12)', color: 'var(--s-applied)' },
  awarded: { bg: 'rgba(245,158,11,0.15)', color: 'var(--s-considering)' },
  closed:  { bg: 'rgba(239,68,68,0.12)',  color: 'var(--s-rejected)' },
}

const STATUS_LABELS = {
  open:    'Open / Researching',
  applied: 'Applied',
  awarded: 'Awarded 🎉',
  closed:  'Closed / Rejected',
}

function Val({ children }) {
  if (!children && children !== 0)
    return <span className="cds-field__val empty">—</span>
  return <span className="cds-field__val">{children}</span>
}

export default function ScholarshipPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { scholarships, colleges, updateScholarship, deleteScholarship, withUndo } = useStore()

  const scholarship = scholarships.find((s) => s.id === id)

  const [formOpen, setFormOpen]     = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)

  if (!scholarship && leaving) return null

  if (!scholarship) {
    return (
      <div style={{ padding: 40, color: 'var(--text-muted)' }}>
        Scholarship not found.{' '}
        <Link to="/scholarships" style={{ color: 'var(--accent)' }}>
          Go back
        </Link>
      </div>
    )
  }

  const {
    name, provider, amount, currency, deadline, status,
    website, collegeLink, renewable, fullTuition, coversMisc,
    notes,
  } = scholarship

  const linkedCollege = colleges.find((c) => c.id === collegeLink)
  const days = daysUntil(deadline)
  const col = STATUS_COLORS[status] ?? STATUS_COLORS.open

  const currencySymbol = { USD: '$', INR: '₹', EUR: '€', GBP: '£' }[currency ?? 'USD'] ?? '$'

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/scholarships">Scholarships</Link>
        <span className="breadcrumb-sep">/</span>
        <span style={{ color: 'var(--text-primary)' }}>{name}</span>
      </div>

      {/* Header */}
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="page-title" style={{ fontSize: 26 }}>{name}</h1>
            <span
              className="badge"
              style={{ background: col.bg, color: col.color }}
            >
              {STATUS_LABELS[status] ?? status}
            </span>
          </div>
          {provider && (
            <div className="page-subtitle">{provider}</div>
          )}
        </div>
        <div className="page-actions">
          {website && (
            <a
              href={website.startsWith('http') ? website : `https://${website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
              id="scholarship-website-link"
            >
              <ExternalLink size={13} /> Website
            </a>
          )}
          <button
            className="btn btn-ghost btn-sm"
            id="edit-scholarship-page-btn"
            onClick={() => setFormOpen(true)}
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            className="btn btn-danger btn-sm"
            id="delete-scholarship-page-btn"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="college-page">
        {/* ── Sidebar ── */}
        <div className="college-detail-sidebar">

          {/* Amount */}
          <div className="cds-section">
            <div className="cds-section-title flex items-center gap-2">
              <DollarSign size={11} /> Award Details
            </div>
            <div className="cds-field">
              <div className="cds-field__key">Amount</div>
              {amount ? (
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)' }}>
                  {currencySymbol}{Number(amount).toLocaleString()}
                </div>
              ) : (
                <span className="cds-field__val empty">Not specified</span>
              )}
            </div>
            <div className="flex gap-2 flex-wrap mt-2">
              {renewable && (
                <span className="chip chip-ok">
                  <RefreshCw size={9} /> Renewable
                </span>
              )}
              {fullTuition && (
                <span className="chip chip-ok">
                  <CheckCircle2 size={9} /> Full Tuition
                </span>
              )}
              {coversMisc && (
                <span className="chip chip-ok">
                  <LayoutList size={9} /> Living Expenses
                </span>
              )}
            </div>
          </div>

          {/* Deadline */}
          <div className="cds-section">
            <div className="cds-section-title flex items-center gap-2">
              <Calendar size={11} /> Deadline
            </div>
            <div className="cds-field">
              <Val>{deadline ? formatDate(deadline) : null}</Val>
              {days !== null && days >= 0 && (
                <div
                  style={{
                    fontSize: 12,
                    marginTop: 4,
                    color:
                      days <= 7
                        ? 'var(--danger)'
                        : days <= 30
                        ? 'var(--warning)'
                        : 'var(--text-muted)',
                    fontWeight: 600,
                  }}
                >
                  {days === 0 ? 'Due today!' : days === 1 ? 'Due tomorrow' : `${days} days left`}
                </div>
              )}
              {days !== null && days < 0 && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  Deadline has passed
                </div>
              )}
            </div>
          </div>

          {/* Linked college */}
          {linkedCollege && (
            <div className="cds-section">
              <div className="cds-section-title flex items-center gap-2">
                <Award size={11} /> Linked University
              </div>
              <Link
                to={`/colleges/${linkedCollege.id}`}
                style={{ textDecoration: 'none' }}
              >
                <div className="upcoming-item" style={{ padding: '8px 10px' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {linkedCollege.name}
                    </div>
                    {linkedCollege.program && (
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                        {linkedCollege.program}
                      </div>
                    )}
                  </div>
                  <ExternalLink size={12} color="var(--text-muted)" />
                </div>
              </Link>
            </div>
          )}
        </div>

        {/* ── Rich text notes ── */}
        <div>
          <div
            className="flex items-center justify-between"
            style={{ marginBottom: 14 }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Research Notes
            </div>
          </div>
          <RichEditor
            content={notes}
            onChange={(json) => updateScholarship(id, { notes: json })}
            placeholder="Research notes, eligibility criteria, essay requirements, contact info, application checklist…"
          />
        </div>
      </div>

      {/* Dialogs */}
      <ScholarshipForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={scholarship}
        onSubmit={(data) => updateScholarship(id, data)}
        colleges={colleges}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Scholarship"
        description={`Remove "${name}" and all its notes permanently?`}
        confirmLabel="Delete"
        onConfirm={() => { setLeaving(true); withUndo(`Deleted ${scholarship.name}`, () => deleteScholarship(id)); navigate('/scholarships') }}
      />
    </div>
  )
}
