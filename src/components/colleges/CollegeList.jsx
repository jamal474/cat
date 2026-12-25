import React, { useState } from 'react'
import { Columns3, LayoutGrid, Plus, Search, GraduationCap, Trophy, ArrowUpDown } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import CollegeBoard from './CollegeBoard.jsx'
import CollegeCard from './CollegeCard.jsx'
import CollegeForm from './CollegeForm.jsx'
import { STATUSES } from './statuses.js'
import QuickAdd from './QuickAdd.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import EmptyState from '../shared/EmptyState.jsx'
import { cheerIfAdmitted } from '../../utils/toast.js'
import Segmented from '../shared/Segmented.jsx'
import { useGlide } from '../shared/motion.js'

const VIEW_KEY = 'cat-college-view'

const ALL_STATUSES = [
  { value: 'all',          label: 'All' },
  { value: 'wishlist',     label: 'Wishlist' },
  { value: 'considering',  label: 'Considering' },
  { value: 'applying',     label: 'Applying' },
  { value: 'applied',      label: 'Applied' },
  { value: 'admitted',     label: 'Admitted' },
  { value: 'rejected',     label: 'Rejected' },
  { value: 'waitlisted',   label: 'Waitlisted' },
]

const ALL_CATEGORIES = [
  { value: 'all',       label: 'All Categories' },
  { value: 'ambitious', label: 'Ambitious' },
  { value: 'target',    label: 'Target' },
  { value: 'safe',      label: 'Safe' },
  { value: '',          label: 'Uncategorised' },
]

export default function CollegeList() {
  const { colleges, addCollege, updateCollege, deleteCollege, withUndo } = useStore()

  const [view, setView]               = useState(() => (localStorage.getItem(VIEW_KEY) === 'board' ? 'board' : 'cards'))
  const [search, setSearch]           = useState('')
  const [statusFilter, setStatus]     = useState('all')
  const [categoryFilter, setCategory] = useState('all')
  const [sortBy, setSortBy]           = useState('deadline') // 'deadline' | 'ranking'
  const [formOpen, setFormOpen]       = useState(false)
  const [editTarget, setEditTarget]   = useState(null)
  const [quickOpen, setQuickOpen]     = useState(false)
  const [draft, setDraft]             = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = colleges.filter((c) => {
    // The board already sorts by status
    const matchStatus   = view === 'board' || statusFilter === 'all' || c.status === statusFilter
    const matchCategory = categoryFilter === 'all' || c.category === categoryFilter
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      c.name?.toLowerCase().includes(q) ||
      c.program?.toLowerCase().includes(q) ||
      c.city?.toLowerCase().includes(q) ||
      c.state_?.toLowerCase().includes(q) ||
      c.country?.toLowerCase().includes(q)
    return matchStatus && matchCategory && matchSearch
  })

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'ranking') {
      const ra = Number(a.ranking) || Infinity
      const rb = Number(b.ranking) || Infinity
      return ra - rb
    }
    // Default: deadline ascending, undated last
    if (!a.applicationDeadline && !b.applicationDeadline) return 0
    if (!a.applicationDeadline) return 1
    if (!b.applicationDeadline) return -1
    return a.applicationDeadline.localeCompare(b.applicationDeadline)
  })

  const { list } = useGlide()

  const changeView = (next) => {
    setView(next)
    try { localStorage.setItem(VIEW_KEY, next) } catch { /* only a preference */ }
  }

  const handleAdd = () => {
    setQuickOpen(true)
  }

  const handleFullForm = (fields) => {
    setQuickOpen(false)
    setEditTarget(null)
    setDraft(fields)
    setFormOpen(true)
  }

  const handleSubmit = (data) => {
    if (editTarget) {
      updateCollege(editTarget.id, data)
      cheerIfAdmitted(editTarget, data)
    } else {
      addCollege(data)
    }
  }

  const handleEdit = (college) => {
    setEditTarget(college)
    setFormOpen(true)
  }

  const handleDelete = (college) => {
    setDeleteTarget(college)
  }

  const move = (id, status) => {
    const college = colleges.find((c) => c.id === id)
    const label = STATUSES.find((s) => s.value === status).label
    const admitted = status === 'admitted'
    withUndo(
      admitted ? `You got into ${college.name}!` : `${college.name} moved to ${label}`,
      () => updateCollege(id, { status }),
      { icon: admitted ? 'cat' : 'done' }
    )
  }

  const confirmDelete = () => {
    if (deleteTarget) withUndo(`Deleted ${deleteTarget.name}`, () => deleteCollege(deleteTarget.id))
    setDeleteTarget(null)
  }

  return (
    <div>
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Colleges</h1>
          <div className="page-subtitle">
            {colleges.length} college{colleges.length !== 1 ? 's' : ''} tracked
          </div>
        </div>
        <div className="page-actions">
          <Segmented
            label="View" value={view} onChange={changeView}
            options={[{ value: 'cards', label: 'Cards', icon: LayoutGrid }, { value: 'board', label: 'Board', icon: Columns3, id: 'board-view' }]}
          />
          <button
            id="add-college-btn"
            className="btn btn-primary"
            onClick={handleAdd}
          >
            <Plus size={14} />
            Add College
          </button>
        </div>
      </div>

      {/* Search + status filters */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={13} />
          <input
            id="college-search"
            placeholder="Search colleges…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {view === 'cards' && ALL_STATUSES.map((s) => (
          <button
            key={s.value}
            id={`filter-${s.value}`}
            className={`filter-chip${statusFilter === s.value ? ' active' : ''}`}
            onClick={() => setStatus(s.value)}
          >
            {s.label}
            {s.value !== 'all' &&
              colleges.filter((c) => c.status === s.value).length > 0 && (
                <span style={{ marginLeft: 4, opacity: 0.7 }}>
                  {colleges.filter((c) => c.status === s.value).length}
                </span>
              )}
          </button>
        ))}
      </div>

      {/* Category + sort filter row */}
      <div className="filter-bar" style={{ marginBottom: 22 }}>
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            id={`category-filter-${cat.value || 'none'}`}
            className={`filter-chip${categoryFilter === cat.value ? ' active' : ''}`}
            onClick={() => setCategory(cat.value)}
          >
            {cat.label}
            {cat.value !== 'all' && (
              <span style={{ marginLeft: 4, opacity: 0.7 }}>
                {colleges.filter((c) => (c.category ?? '') === cat.value).length}
              </span>
            )}
          </button>
        ))}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Sort toggle */}
        <button
          id="sort-by-deadline"
          className={`filter-chip${sortBy === 'deadline' ? ' active' : ''}`}
          onClick={() => setSortBy('deadline')}
          title="Sort by application deadline"
        >
          <ArrowUpDown size={11} />
          Deadline
        </button>
        <button
          id="sort-by-ranking"
          className={`filter-chip${sortBy === 'ranking' ? ' active' : ''}`}
          onClick={() => setSortBy('ranking')}
          title="Sort by university ranking (best rank first)"
        >
          <Trophy size={11} />
          Ranking
        </button>
      </div>

      {/* Grid */}
      {sorted.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title={search || statusFilter !== 'all' ? 'No colleges match' : 'No colleges yet'}
          description={
            search || statusFilter !== 'all'
              ? 'Try adjusting your search or filter.'
              : 'Add your first college to start tracking your applications.'
          }
          action={
            !search && statusFilter === 'all' ? (
              <button className="btn btn-primary" id="add-first-college" onClick={handleAdd}>
                <Plus size={14} />
                Add College
              </button>
            ) : null
          }
        />
      ) : view === 'board' ? (
        <CollegeBoard colleges={sorted} onMove={move} />
      ) : (
        <div className="colleges-grid" ref={list}>
          {sorted.map((c) => (
            <CollegeCard
              key={c.id}
              college={c}
              onEdit={() => handleEdit(c)}
              onDelete={() => handleDelete(c)}
            />
          ))}
        </div>
      )}

      {/* Forms / Dialogs */}
      <QuickAdd open={quickOpen} onOpenChange={setQuickOpen} onFullForm={handleFullForm} />
      <CollegeForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editTarget}
        draft={draft}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Delete College"
        description={`Remove "${deleteTarget?.name}" from your tracker? This will also delete all notes for this college.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </div>
  )
}
