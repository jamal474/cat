import React, { useState } from 'react'
import { Plus, Search, Award } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Calendar, DollarSign, Pencil, Trash2 } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import ScholarshipForm from './ScholarshipForm.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import EmptyState from '../shared/EmptyState.jsx'
import { useGlide } from '../shared/motion.js'
import { formatDate, daysUntil } from '../../utils/dates.js'

const STATUS_COLORS = {
  open:    { bg: 'rgba(16,185,129,0.12)', color: 'var(--s-admitted)' },
  applied: { bg: 'rgba(139,92,246,0.12)', color: 'var(--s-applied)' },
  awarded: { bg: 'rgba(245,158,11,0.15)', color: 'var(--s-considering)' },
  closed:  { bg: 'rgba(239,68,68,0.12)',  color: 'var(--s-rejected)' },
}

const STATUS_LABELS = {
  open:    'Open',
  applied: 'Applied',
  awarded: 'Awarded 🎉',
  closed:  'Closed',
}

const ALL_STATUS_FILTERS = [
  { value: 'all',    label: 'All' },
  { value: 'open',   label: 'Open' },
  { value: 'applied',label: 'Applied' },
  { value: 'awarded',label: 'Awarded' },
  { value: 'closed', label: 'Closed' },
]

function ScholarshipCard({ scholarship, colleges, onEdit, onDelete }) {
  const { id, name, provider, amount, currency, deadline, status, collegeLink } = scholarship
  const linkedCollege = colleges.find((c) => c.id === collegeLink)
  const days = daysUntil(deadline)
  const col = STATUS_COLORS[status] ?? STATUS_COLORS.open

  const stopProp = (fn) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    fn()
  }

  return (
    <Link to={`/scholarships/${id}`} className="scholarship-card" id={`scholarship-card-${id}`} data-glide={scholarship.id}>
      <div className="flex items-center justify-between mb-2">
        <span
          className="badge"
          style={{ background: col.bg, color: col.color }}
        >
          {STATUS_LABELS[status] ?? status}
        </span>
        <div className="scholarship-card__actions">
          <button
            className="btn-icon btn-icon-ghost"
            title="Edit"
            id={`edit-scholarship-${id}`}
            onClick={stopProp(onEdit)}
          >
            <Pencil size={13} />
          </button>
          <button
            className="btn-icon btn-icon-ghost"
            title="Delete"
            id={`delete-scholarship-${id}`}
            onClick={stopProp(onDelete)}
            style={{ color: 'var(--danger)' }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div className="scholarship-card__name">{name}</div>
      {provider && (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>
          {provider}
        </div>
      )}

      {amount && (
        <div className="scholarship-card__amount">
          {currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$'}
          {Number(amount).toLocaleString()}
        </div>
      )}

      <div className="scholarship-card__meta">
        {deadline && (
          <div className="scholarship-card__row">
            <Calendar size={11} />
            <span>Deadline: {formatDate(deadline)}</span>
            {days !== null && days >= 0 && (
              <span
                className="chip"
                style={
                  days <= 7
                    ? { background: 'var(--danger-subtle)', color: 'var(--danger)', marginLeft: 4 }
                    : days <= 30
                    ? { background: 'var(--warning-subtle)', color: 'var(--warning)', marginLeft: 4 }
                    : { marginLeft: 4 }
                }
              >
                {days === 0 ? 'Today' : `${days}d`}
              </span>
            )}
          </div>
        )}
        {linkedCollege && (
          <div className="scholarship-card__row">
            <DollarSign size={11} />
            <span>Linked: {linkedCollege.name}</span>
          </div>
        )}
      </div>
    </Link>
  )
}

export default function ScholarshipList() {
  const { scholarships, colleges, addScholarship, updateScholarship, deleteScholarship, withUndo } = useStore()

  const [search, setSearch]         = useState('')
  const [statusFilter, setStatus]   = useState('all')
  const [formOpen, setFormOpen]     = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { list } = useGlide()

  const filtered = scholarships
    .filter((s) => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.provider?.toLowerCase().includes(q)
      const matchStatus = statusFilter === 'all' || s.status === statusFilter
      return matchSearch && matchStatus
    })
    .sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return a.deadline.localeCompare(b.deadline)
    })

  const totalPotential = scholarships
    .filter((s) => s.status !== 'closed')
    .reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0)

  const handleSubmit = (data) => {
    if (editTarget) {
      updateScholarship(editTarget.id, data)
    } else {
      addScholarship(data)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Scholarships</h1>
          <div className="page-subtitle">
            {scholarships.length} scholarship{scholarships.length !== 1 ? 's' : ''} tracked
            {totalPotential > 0 && (
              <span style={{ marginLeft: 10, color: 'var(--accent)' }}>
                · ${totalPotential.toLocaleString()} potential funding
              </span>
            )}
          </div>
        </div>
        <div className="page-actions">
          <button
            id="add-scholarship-btn"
            className="btn btn-primary"
            onClick={() => { setEditTarget(null); setFormOpen(true) }}
          >
            <Plus size={14} />
            Add Scholarship
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={13} />
          <input
            id="scholarship-search"
            placeholder="Search scholarships…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {ALL_STATUS_FILTERS.map((s) => (
          <button
            key={s.value}
            id={`scholarship-filter-${s.value}`}
            className={`filter-chip${statusFilter === s.value ? ' active' : ''}`}
            onClick={() => setStatus(s.value)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Award}
          title={search || statusFilter !== 'all' ? 'No scholarships match' : 'No scholarships yet'}
          description={
            search || statusFilter !== 'all'
              ? 'Try adjusting your search or filter.'
              : 'Track scholarships, fellowships, and funding opportunities.'
          }
          action={
            !search && statusFilter === 'all' ? (
              <button
                className="btn btn-primary"
                id="add-first-scholarship"
                onClick={() => { setEditTarget(null); setFormOpen(true) }}
              >
                <Plus size={14} />
                Add Scholarship
              </button>
            ) : null
          }
        />
      ) : (
        <div className="scholarship-grid" ref={list}>
          {filtered.map((s) => (
            <ScholarshipCard
              key={s.id}
              scholarship={s}
              colleges={colleges}
              onEdit={() => { setEditTarget(s); setFormOpen(true) }}
              onDelete={() => setDeleteTarget(s)}
            />
          ))}
        </div>
      )}

      <ScholarshipForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editTarget}
        onSubmit={handleSubmit}
        colleges={colleges}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Delete Scholarship"
        description={`Remove "${deleteTarget?.name}" and all its notes?`}
        confirmLabel="Delete"
        onConfirm={() => { withUndo(`Deleted ${deleteTarget.name}`, () => deleteScholarship(deleteTarget.id)); setDeleteTarget(null) }}
      />
    </div>
  )
}
