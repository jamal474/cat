import React, { useState, useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, Plus, Trash2, Link as LinkIcon } from 'lucide-react'

const STATUS_OPTIONS = [
  { value: 'wishlist',     label: 'Wishlist' },
  { value: 'considering',  label: 'Under Consideration' },
  { value: 'applying',     label: 'Applying' },
  { value: 'applied',      label: 'Applied' },
  { value: 'admitted',     label: 'Admitted' },
  { value: 'rejected',     label: 'Rejected' },
  { value: 'waitlisted',   label: 'Waitlisted' },
]

const CATEGORY_OPTIONS = [
  { value: '',          label: '— Not set —' },
  { value: 'ambitious', label: 'Ambitious' },
  { value: 'target',    label: 'Target' },
  { value: 'safe',      label: 'Safe' },
]

const REQ_OPTIONS = [
  { value: 'required', label: 'Required' },
  { value: 'optional', label: 'Optional' },
  { value: 'not-required', label: 'Not Required' },
]

const SOP_OPTIONS = [
  { value: 'not-started', label: 'Not Started' },
  { value: 'drafting',    label: 'Drafting' },
  { value: 'final',       label: 'Final Draft' },
  { value: 'submitted',   label: 'Submitted' },
]

const TRANSCRIPT_OPTIONS = [
  { value: 'not-requested', label: 'Not Requested' },
  { value: 'requested',     label: 'Requested' },
  { value: 'sent',          label: 'Sent' },
  { value: 'verified',      label: 'Verified' },
]

const LOR_STATUS_OPTIONS = [
  { value: 'not-asked',  label: 'Not Asked' },
  { value: 'asked',      label: 'Asked' },
  { value: 'submitted',  label: 'Submitted' },
]

const EMPTY_FORM = {
  name: '',
  ranking: '',
  city: '',
  state_: '',
  country: 'USA',
  program: '',
  department: '',
  website: '',
  detailsLink: '',
  status: 'wishlist',
  category: '',
  applicationDeadline: '',
  documentDeadline: '',
  interviewDate: '',
  decisionDate: '',
  tuitionUSD: '',
  appFee: '',
  // GRE – requirement for this college
  greRequired: 'required',
  greCutoffTotal: '',
  greCutoffVerbal: '',
  greCutoffQuant: '',
  greCutoffAWA: '',
  greWaiverAvailable: false,
  // English test – requirement for this college
  testType: 'TOEFL',
  testRequired: 'required',
  testCutoffScore: '',
  // SOP / LOR / Transcript
  sopStatus: 'not-started',
  lors: [{ name: '', status: 'not-asked' }, { name: '', status: 'not-asked' }],
  transcriptStatus: 'not-requested',
  // Visa / notes
  visaNotes: '',
  scholarshipAvailable: false,
  // Specializations being considered
  specializations: [],
  // People to contact
  contacts: [],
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

export default function CollegeForm({ open, onOpenChange, initial, onSubmit }) {
  const isEdit = !!initial
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...EMPTY_FORM, ...initial } : EMPTY_FORM)
    }
  }, [open, initial])

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  // ── LOR helpers ───────────────────────────────────────────────────────────
  const addLor = () => {
    set('lors', [...(form.lors ?? []), { name: '', status: 'not-asked' }])
  }

  const setLor = (i, field, val) => {
    const next = [...(form.lors ?? [])]
    next[i] = { ...next[i], [field]: val }
    set('lors', next)
  }

  const removeLor = (i) => {
    const next = [...(form.lors ?? [])]
    next.splice(i, 1)
    set('lors', next)
  }

  // ── Specialization helpers ────────────────────────────────────────────────
  const addSpec = () => {
    set('specializations', [...(form.specializations ?? []), { name: '', link: '' }])
  }

  const setSpec = (i, field, val) => {
    const next = [...(form.specializations ?? [])]
    next[i] = { ...next[i], [field]: val }
    set('specializations', next)
  }

  const removeSpec = (i) => {
    const next = [...(form.specializations ?? [])]
    next.splice(i, 1)
    set('specializations', next)
  }

  // ── Contact helpers ───────────────────────────────────────────────────────
  const addContact = () => {
    set('contacts', [...(form.contacts ?? []), { name: '', linkedin: '' }])
  }

  const setContact = (i, field, val) => {
    const next = [...(form.contacts ?? [])]
    next[i] = { ...next[i], [field]: val }
    set('contacts', next)
  }

  const removeContact = (i) => {
    const next = [...(form.contacts ?? [])]
    next.splice(i, 1)
    set('contacts', next)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSubmit(form)
    onOpenChange(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content wide" aria-describedby="college-form-desc">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <Dialog.Title className="dialog-title">
              {isEdit ? 'Edit College' : 'Add College'}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="btn-icon btn-icon-ghost" id="close-college-form">
                <X size={15} />
              </button>
            </Dialog.Close>
          </div>
          <p id="college-form-desc" className="dialog-desc">
            {isEdit
              ? 'Update the details for this college application.'
              : 'Fill in the details to track this college application.'}
          </p>

          <form onSubmit={handleSubmit}>
            {/* ── Basic Info ─────────────────────────────── */}
            <div className="form-section-title" style={{ borderTop: 'none', paddingTop: 0 }}>
              Basic Info
            </div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="University Name" colSpan={2}>
                <input
                  id="college-name"
                  className="input"
                  required
                  placeholder="e.g. Carnegie Mellon University"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                />
              </Field>
              <Field label="University Ranking (QS / US News)">
                <input
                  id="college-ranking"
                  type="number"
                  className="input"
                  placeholder="e.g. 52"
                  min={1}
                  value={form.ranking}
                  onChange={(e) => set('ranking', e.target.value)}
                />
              </Field>
              <Field label="Program / Degree">
                <input
                  id="college-program"
                  className="input"
                  placeholder="e.g. MS Computer Science"
                  value={form.program}
                  onChange={(e) => set('program', e.target.value)}
                />
              </Field>
              <Field label="Department">
                <input
                  id="college-dept"
                  className="input"
                  placeholder="e.g. School of Computer Science"
                  value={form.department}
                  onChange={(e) => set('department', e.target.value)}
                />
              </Field>
              <Field label="City">
                <input
                  id="college-city"
                  className="input"
                  placeholder="e.g. Pittsburgh"
                  value={form.city}
                  onChange={(e) => set('city', e.target.value)}
                />
              </Field>
              <Field label="State">
                <input
                  id="college-state"
                  className="input"
                  placeholder="e.g. PA"
                  value={form.state_}
                  onChange={(e) => set('state_', e.target.value)}
                />
              </Field>
              <Field label="Status">
                <select
                  id="college-status"
                  className="input select-native"
                  value={form.status}
                  onChange={(e) => set('status', e.target.value)}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Category">
                <select
                  id="college-category"
                  className="input select-native"
                  value={form.category}
                  onChange={(e) => set('category', e.target.value)}
                >
                  {CATEGORY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="University Website">
                <input
                  id="college-website"
                  className="input"
                  placeholder="https://..."
                  value={form.website}
                  onChange={(e) => set('website', e.target.value)}
                />
              </Field>
              <Field label="Application Details Page" colSpan={2}>
                <div style={{ position: 'relative' }}>
                  <LinkIcon size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input
                    id="college-details-link"
                    className="input"
                    placeholder="Link to the program's application / details page"
                    value={form.detailsLink}
                    onChange={(e) => set('detailsLink', e.target.value)}
                    style={{ paddingLeft: 30 }}
                  />
                </div>
              </Field>
            </div>

            {/* ── Dates ──────────────────────────────────── */}
            <div className="form-section-title">Important Dates</div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="Application Deadline">
                <input
                  id="college-app-deadline"
                  type="date"
                  className="input"
                  value={form.applicationDeadline}
                  onChange={(e) => set('applicationDeadline', e.target.value)}
                />
              </Field>
              <Field label="Document Deadline">
                <input
                  id="college-doc-deadline"
                  type="date"
                  className="input"
                  value={form.documentDeadline}
                  onChange={(e) => set('documentDeadline', e.target.value)}
                />
              </Field>
              <Field label="Interview Date">
                <input
                  id="college-interview-date"
                  type="date"
                  className="input"
                  value={form.interviewDate}
                  onChange={(e) => set('interviewDate', e.target.value)}
                />
              </Field>
              <Field label="Decision Date">
                <input
                  id="college-decision-date"
                  type="date"
                  className="input"
                  value={form.decisionDate}
                  onChange={(e) => set('decisionDate', e.target.value)}
                />
              </Field>
            </div>

            {/* ── Financials ─────────────────────────────── */}
            <div className="form-section-title">Financials</div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="Annual Tuition (USD)">
                <input
                  id="college-tuition"
                  type="number"
                  className="input"
                  placeholder="e.g. 55000"
                  value={form.tuitionUSD}
                  onChange={(e) => set('tuitionUSD', e.target.value)}
                />
              </Field>
              <Field label="Application Fee (USD)">
                <input
                  id="college-app-fee"
                  type="number"
                  className="input"
                  placeholder="e.g. 90"
                  value={form.appFee}
                  onChange={(e) => set('appFee', e.target.value)}
                />
              </Field>
              <Field label="Scholarship Available" colSpan={2}>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    id="college-scholarship-available"
                    type="checkbox"
                    checked={form.scholarshipAvailable}
                    onChange={(e) => set('scholarshipAvailable', e.target.checked)}
                    style={{ accentColor: 'var(--accent)', width: 14, height: 14 }}
                  />
                  <label htmlFor="college-scholarship-available" className="pointer" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    Scholarship / funding available for this program
                  </label>
                </div>
              </Field>
            </div>

            {/* ── GRE Requirement ───────────────────────────── */}
            <div className="form-section-title">GRE Requirement</div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="GRE Required by College">
                <select
                  id="gre-required"
                  className="input select-native"
                  value={form.greRequired}
                  onChange={(e) => set('greRequired', e.target.value)}
                >
                  {REQ_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </Field>
              {form.greRequired !== 'not-required' && (
                <>
                  <Field label="Min. Total Score (cutoff)">
                    <input id="gre-cutoff-total" type="number" className="input" placeholder="e.g. 315" value={form.greCutoffTotal} onChange={(e) => set('greCutoffTotal', e.target.value)} />
                  </Field>
                  <Field label="Min. Verbal">
                    <input id="gre-cutoff-verbal" type="number" className="input" placeholder="e.g. 155" value={form.greCutoffVerbal} onChange={(e) => set('greCutoffVerbal', e.target.value)} />
                  </Field>
                  <Field label="Min. Quant">
                    <input id="gre-cutoff-quant" type="number" className="input" placeholder="e.g. 160" value={form.greCutoffQuant} onChange={(e) => set('greCutoffQuant', e.target.value)} />
                  </Field>
                  <Field label="Min. AWA">
                    <input id="gre-cutoff-awa" type="number" step="0.5" className="input" placeholder="e.g. 3.5" value={form.greCutoffAWA} onChange={(e) => set('greCutoffAWA', e.target.value)} />
                  </Field>
                </>
              )}
              <Field label="GRE Waiver Available" colSpan={form.greRequired === 'not-required' ? 1 : 2}>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    id="gre-waiver-available"
                    type="checkbox"
                    checked={form.greWaiverAvailable}
                    onChange={(e) => set('greWaiverAvailable', e.target.checked)}
                    style={{ accentColor: 'var(--accent)', width: 14, height: 14 }}
                  />
                  <label htmlFor="gre-waiver-available" className="pointer" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    This college offers a GRE waiver
                  </label>
                </div>
              </Field>
            </div>

            {/* ── English Proficiency ───────────────────────── */}
            <div className="form-section-title">English Proficiency Test</div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="Test Type">
                <select
                  id="test-type"
                  className="input select-native"
                  value={form.testType}
                  onChange={(e) => set('testType', e.target.value)}
                >
                  <option value="TOEFL">TOEFL</option>
                  <option value="IELTS">IELTS</option>
                  <option value="Duolingo">Duolingo English Test</option>
                </select>
              </Field>
              <Field label="Test Required by College">
                <select
                  id="test-required"
                  className="input select-native"
                  value={form.testRequired}
                  onChange={(e) => set('testRequired', e.target.value)}
                >
                  {REQ_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </Field>
              {form.testRequired !== 'not-required' && (
                <Field label={
                  form.testType === 'IELTS'
                    ? 'Min. IELTS Score (out of 9)'
                    : form.testType === 'Duolingo'
                    ? 'Min. Duolingo Score'
                    : 'Min. TOEFL Score (out of 120)'
                }>
                  <input
                    id="test-cutoff-score"
                    type="number"
                    step={form.testType === 'IELTS' ? '0.5' : '1'}
                    className="input"
                    placeholder={form.testType === 'IELTS' ? 'e.g. 7.0' : form.testType === 'Duolingo' ? 'e.g. 120' : 'e.g. 100'}
                    value={form.testCutoffScore}
                    onChange={(e) => set('testCutoffScore', e.target.value)}
                  />
                </Field>
              )}
            </div>

            {/* ── SOP / LOR / Transcript ────────────────────── */}
            <div className="form-section-title">SOP / LOR / Transcript</div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="SOP Status">
                <select
                  id="sop-status"
                  className="input select-native"
                  value={form.sopStatus}
                  onChange={(e) => set('sopStatus', e.target.value)}
                >
                  {SOP_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Transcript Status">
                <select
                  id="transcript-status"
                  className="input select-native"
                  value={form.transcriptStatus}
                  onChange={(e) => set('transcriptStatus', e.target.value)}
                >
                  {TRANSCRIPT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </Field>
            </div>

            {/* LOR dynamic rows */}
            <div style={{ marginBottom: 12 }}>
              <div className="label" style={{ marginBottom: 6 }}>Letters of Recommendation</div>
              {(form.lors ?? []).map((lor, i) => (
                <div
                  key={i}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr auto',
                    gap: 8,
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <input
                    id={`lor-name-${i}`}
                    className="input"
                    placeholder={`Recommender ${i + 1} name`}
                    value={lor.name}
                    onChange={(e) => setLor(i, 'name', e.target.value)}
                  />
                  <select
                    id={`lor-status-${i}`}
                    className="input select-native"
                    value={lor.status}
                    onChange={(e) => setLor(i, 'status', e.target.value)}
                  >
                    {LOR_STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    id={`remove-lor-${i}`}
                    className="btn-icon btn-icon-ghost"
                    title="Remove LOR"
                    onClick={() => removeLor(i)}
                    style={{ color: 'var(--danger)', flexShrink: 0 }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                id="add-lor-btn"
                className="btn btn-ghost btn-sm"
                onClick={addLor}
                style={{ marginTop: 4 }}
              >
                <Plus size={13} />
                Add LOR
              </button>
            </div>

            {/* ── Specializations ───────────────────────────── */}
            <div className="form-section-title">Specializations Being Considered</div>
            <div style={{ marginBottom: 12 }}>
              {(form.specializations ?? []).map((spec, i) => (
                <div
                  key={i}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr auto',
                    gap: 8,
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <input
                    id={`spec-name-${i}`}
                    className="input"
                    placeholder="e.g. MS SE in Embedded Systems"
                    value={spec.name}
                    onChange={(e) => setSpec(i, 'name', e.target.value)}
                  />
                  <input
                    id={`spec-link-${i}`}
                    className="input"
                    placeholder="Program page URL (optional)"
                    value={spec.link}
                    onChange={(e) => setSpec(i, 'link', e.target.value)}
                  />
                  <button
                    type="button"
                    id={`remove-spec-${i}`}
                    className="btn-icon btn-icon-ghost"
                    title="Remove specialization"
                    onClick={() => removeSpec(i)}
                    style={{ color: 'var(--danger)', flexShrink: 0 }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                id="add-spec-btn"
                className="btn btn-ghost btn-sm"
                onClick={addSpec}
                style={{ marginTop: 4 }}
              >
                <Plus size={13} />
                Add Specialization
              </button>
            </div>

            {/* ── Visa Notes ────────────────────────────────── */}
            <div className="form-section-title">Visa / Additional Notes</div>
            <Field label="Visa Notes">
              <textarea
                id="visa-notes"
                className="input textarea"
                placeholder="OPT status, CPT eligibility, H-1B sponsorship notes, I-20 processing time…"
                value={form.visaNotes}
                onChange={(e) => set('visaNotes', e.target.value)}
              />
            </Field>

            {/* ── People to Contact ─────────────────────────── */}
            <div className="form-section-title">People to Contact</div>
            <div style={{ marginBottom: 12 }}>
              {(form.contacts ?? []).map((contact, i) => (
                <div
                  key={i}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr auto',
                    gap: 8,
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <input
                    id={`contact-name-${i}`}
                    className="input"
                    placeholder="Name (e.g. John Doe)"
                    value={contact.name}
                    onChange={(e) => setContact(i, 'name', e.target.value)}
                  />
                  <input
                    id={`contact-linkedin-${i}`}
                    className="input"
                    placeholder="LinkedIn profile URL"
                    value={contact.linkedin}
                    onChange={(e) => setContact(i, 'linkedin', e.target.value)}
                  />
                  <button
                    type="button"
                    id={`remove-contact-${i}`}
                    className="btn-icon btn-icon-ghost"
                    title="Remove contact"
                    onClick={() => removeContact(i)}
                    style={{ color: 'var(--danger)', flexShrink: 0 }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                id="add-contact-btn"
                className="btn btn-ghost btn-sm"
                onClick={addContact}
                style={{ marginTop: 4 }}
              >
                <Plus size={13} />
                Add Person
              </button>
            </div>

            {/* Footer */}
            <div className="dialog-footer">
              <Dialog.Close asChild>
                <button type="button" className="btn btn-ghost" id="cancel-college-form">
                  Cancel
                </button>
              </Dialog.Close>
              <button type="submit" className="btn btn-primary" id="submit-college-form">
                {isEdit ? 'Save Changes' : 'Add College'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
