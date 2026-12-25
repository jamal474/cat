import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import CollegeLogo from '../colleges/CollegeLogo.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import EmptyState from '../shared/EmptyState.jsx'
import Field from '../shared/Field.jsx'
import Modal from '../shared/Modal.jsx'
import { formatDate } from '../../utils/dates.js'
import {
  LETTER_STATUS, assignLetter, listRecommenders, reminderLink, removeLetters, renameLetters, sameName,
} from '../../utils/recommenders.js'

function PersonForm({ person, taken, onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: person?.name ?? '', email: person?.email ?? '', role: person?.role ?? '' })
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const duplicate = taken(form.name)
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (form.name.trim() && !duplicate) onSubmit({ ...form, name: form.name.trim() }) }}>
      <div className="form-grid">
        <Field label="Name" wide hint={duplicate ? 'You already have someone with this name' : undefined}>
          <input id="person-name" className="input" required autoFocus value={form.name} onChange={set('name')} />
        </Field>
        <Field label="Email"><input id="person-email" type="email" className="input" value={form.email} onChange={set('email')} /></Field>
        <Field label="Who they are"><input id="person-role" className="input" placeholder="e.g. Thesis advisor" value={form.role} onChange={set('role')} /></Field>
      </div>
      <div className="dialog-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={duplicate}>Save</button>
      </div>
    </form>
  )
}

export default function RecommendersPage() {
  const { colleges, recommenders, addRecommender, updateRecommender, deleteRecommender, updateCollege, withUndo } = useStore()
  const [editing, setEditing] = useState(null) // null | {} (new) | a person
  const [removing, setRemoving] = useState(null)
  const people = listRecommenders(recommenders, colleges)

  const save = (data) => {
    if (editing.name && !sameName(editing.name, data.name)) {
      editing.letters.forEach(({ college }) =>
        updateCollege(college.id, { lors: renameLetters(college.lors, editing.name, data.name) }))
    }
    if (editing.id) updateRecommender(editing.id, data)
    else addRecommender(data)
    setEditing(null)
  }

  const remove = () => {
    withUndo(`Removed ${removing.name}`, () => {
      removing.letters.forEach(({ college }) =>
        updateCollege(college.id, { lors: removeLetters(college.lors, removing.name) }))
      if (removing.id) deleteRecommender(removing.id)
    })
    setRemoving(null)
  }

  const setStatus = ({ college, index }, status) =>
    updateCollege(college.id, { lors: college.lors.map((l, i) => (i === index ? { ...l, status } : l)) })

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Recommenders</h1>
          <div className="page-subtitle">Who is writing for which college, and what is still open</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" id="add-recommender" onClick={() => setEditing({})}><Plus size={14} /> Add recommender</button>
        </div>
      </div>

      {people.length === 0 && (
        <EmptyState icon={Users} title="No recommenders yet" description="Add each person once, then choose which colleges they're writing for." />
      )}

      {people.map((person) => {
        const others = colleges.filter((c) => !person.letters.some((l) => l.college.id === c.id))
        const sent = person.letters.filter((l) => l.status === 'submitted').length
        return (
          <section className="card panel" key={person.id ?? person.name}>
            <div className="panel__head">
              <div>
                <h2>{person.name}</h2>
                <span className="text-muted">
                  {[person.role, person.email, person.letters.length > 0 && `${sent} of ${person.letters.length} submitted`].filter(Boolean).join(' · ')}
                </span>
              </div>
              <div className="flex gap-1">
                {sent < person.letters.length && (
                  <a className="btn btn-ghost btn-sm" href={reminderLink(person, formatDate)} title="Opens a draft in your email app">
                    <Mail size={13} /> Remind
                  </a>
                )}
                <button className="btn-icon btn-icon-ghost" aria-label={`Edit ${person.name}`} onClick={() => setEditing(person)}><Pencil size={13} /></button>
                <button className="btn-icon btn-icon-ghost" aria-label={`Remove ${person.name}`} onClick={() => setRemoving(person)} style={{ color: 'var(--danger)' }}><Trash2 size={13} /></button>
              </div>
            </div>
            {person.letters.map((letter) => (
              <div className="row-item" key={`${letter.college.id}-${letter.index}`}>
                <CollegeLogo college={letter.college} size={24} />
                <Link to={`/colleges/${letter.college.id}`}>{letter.college.name}</Link>
                {letter.college.applicationDeadline && <span className="text-muted">due {formatDate(letter.college.applicationDeadline)}</span>}
                <select
                  className="input select-native" aria-label={`Letter for ${letter.college.name}`}
                  value={letter.status} onChange={(e) => setStatus(letter, e.target.value)}
                >
                  {LETTER_STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            ))}
            {others.length > 0 && (
              <select
                className="input select-native add-select" aria-label={`Add a college for ${person.name}`} value=""
                onChange={(e) => {
                  const college = colleges.find((c) => c.id === e.target.value)
                  updateCollege(college.id, { lors: assignLetter(college.lors, person.name) })
                }}
              >
                <option value="">+ Writing for another college…</option>
                {others.map((c) => <option key={c.id} value={c.id}>{c.name}{c.program && ` (${c.program})`}</option>)}
              </select>
            )}
          </section>
        )
      })}

      <Modal open={!!editing} onOpenChange={(open) => { if (!open) setEditing(null) }} title={editing?.name ? 'Edit recommender' : 'Add recommender'}>
        {editing && (
          <PersonForm
            person={editing}
            taken={(name) => people.some((p) => sameName(p.name, name) && !sameName(p.name, editing.name))}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={!!removing} onOpenChange={(open) => { if (!open) setRemoving(null) }}
        title={`Remove ${removing?.name}?`}
        description={removing?.letters.length ? `Also removes them from ${removing.letters.length} college${removing.letters.length === 1 ? '' : 's'}.` : undefined}
        confirmLabel="Remove" onConfirm={remove}
      />
    </div>
  )
}
