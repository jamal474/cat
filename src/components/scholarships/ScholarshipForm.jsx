import React, { useState, useEffect, useRef } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { changedFields } from '../../utils/changedFields.js'

const STATUS_OPTIONS = [
  { value: 'open',    label: 'Open / Researching' },
  { value: 'applied', label: 'Applied' },
  { value: 'awarded', label: 'Awarded 🎉' },
  { value: 'closed',  label: 'Closed / Rejected' },
]

const EMPTY_FORM = {
  name: '',
  provider: '',
  collegeLink: '',
  amount: '',
  currency: 'USD',
  deadline: '',
  status: 'open',
  programLevel: 'MS',
  website: '',
  renewable: false,
  fullTuition: false,
  coversMisc: false,
  notes: null,
}

function Field({ label, children, colSpan }) {
  const style = colSpan ? { gridColumn: `span ${colSpan}` } : {}
  return (
    <div className="field" style={style}>
      <label className="label">{label}</label>
      {children}
    </div>
  )
}

export default function ScholarshipForm({
  open,
  onOpenChange,
  initial,
  onSubmit,
  colleges = [],
}) {
  const isEdit = !!initial
  const [form, setForm] = useState(EMPTY_FORM)

  // Fill the form when it opens, and only then (see CollegeForm)
  const start = useRef(null)
  useEffect(() => {
    if (!open) {
      start.current = null
    } else if (!start.current) {
      start.current = { ...EMPTY_FORM, ...initial }
      setForm(start.current)
    }
  }, [open, initial])

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSubmit(isEdit ? changedFields(start.current, form) : form)
    onOpenChange(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content" aria-describedby="scholarship-form-desc">
          <div className="flex items-center justify-between mb-2">
            <Dialog.Title className="dialog-title">
              {isEdit ? 'Edit Scholarship' : 'Add Scholarship'}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="btn-icon btn-icon-ghost" id="close-scholarship-form">
                <X size={15} />
              </button>
            </Dialog.Close>
          </div>
          <p id="scholarship-form-desc" className="dialog-desc">
            Track scholarships and funding opportunities for your applications.
          </p>

          <form onSubmit={handleSubmit}>
            {/* ── Basic ─────────────────────────────── */}
            <div className="form-section-title" style={{ borderTop: 'none', paddingTop: 0 }}>
              Scholarship Details
            </div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="Scholarship Name" colSpan={2}>
                <input
                  id="scholarship-name"
                  className="input"
                  required
                  placeholder="e.g. Fulbright Foreign Student Program"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                />
              </Field>
              <Field label="Provider / Organisation">
                <input
                  id="scholarship-provider"
                  className="input"
                  placeholder="e.g. US Department of State"
                  value={form.provider}
                  onChange={(e) => set('provider', e.target.value)}
                />
              </Field>
              <Field label="Status">
                <select
                  id="scholarship-status"
                  className="input select-native"
                  value={form.status}
                  onChange={(e) => set('status', e.target.value)}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </Field>
            </div>

            {/* ── Amount & Deadline ─────────────────── */}
            <div className="form-section-title">Amount & Deadline</div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="Award Amount">
                <input
                  id="scholarship-amount"
                  type="number"
                  className="input"
                  placeholder="e.g. 25000"
                  value={form.amount}
                  onChange={(e) => set('amount', e.target.value)}
                />
              </Field>
              <Field label="Currency">
                <select
                  id="scholarship-currency"
                  className="input select-native"
                  value={form.currency}
                  onChange={(e) => set('currency', e.target.value)}
                >
                  <option value="USD">USD $</option>
                  <option value="INR">INR ₹</option>
                  <option value="EUR">EUR €</option>
                  <option value="GBP">GBP £</option>
                </select>
              </Field>
              <Field label="Application Deadline">
                <input
                  id="scholarship-deadline"
                  type="date"
                  className="input"
                  value={form.deadline}
                  onChange={(e) => set('deadline', e.target.value)}
                />
              </Field>
              <Field label="Website">
                <input
                  id="scholarship-website"
                  className="input"
                  placeholder="https://..."
                  value={form.website}
                  onChange={(e) => set('website', e.target.value)}
                />
              </Field>
            </div>

            {/* ── Linked College ────────────────────── */}
            {colleges.length > 0 && (
              <>
                <div className="form-section-title">Link to College (optional)</div>
                <Field label="Associated University">
                  <select
                    id="scholarship-college-link"
                    className="input select-native"
                    value={form.collegeLink}
                    onChange={(e) => set('collegeLink', e.target.value)}
                  >
                    <option value="">— Not linked —</option>
                    {colleges.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </Field>
              </>
            )}

            {/* ── Coverage ──────────────────────────── */}
            <div className="form-section-title">Coverage</div>
            <div className="flex gap-4 mt-1" style={{ marginBottom: 4 }}>
              {[
                ['renewable',   'Renewable annually'],
                ['fullTuition', 'Full tuition covered'],
                ['coversMisc',  'Covers living / misc expenses'],
              ].map(([key, lbl]) => (
                <label key={key} className="flex items-center gap-2 pointer" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  <input
                    id={`scholarship-${key}`}
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) => set(key, e.target.checked)}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  {lbl}
                </label>
              ))}
            </div>

            {/* Footer */}
            <div className="dialog-footer">
              <Dialog.Close asChild>
                <button type="button" className="btn btn-ghost" id="cancel-scholarship-form">
                  Cancel
                </button>
              </Dialog.Close>
              <button type="submit" className="btn btn-primary" id="submit-scholarship-form">
                {isEdit ? 'Save Changes' : 'Add Scholarship'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
