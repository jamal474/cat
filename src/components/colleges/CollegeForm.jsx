import React, { useState, useEffect, useRef } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, Plus, Trash2, Link as LinkIcon } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import { listRecommenders } from '../../utils/recommenders.js'
import UniversitySearch from './UniversitySearch.jsx'
import USFigures from './USFigures.jsx'
import { getUniversity, getUSFigures } from '../../utils/universities.js'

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
  country: '',
  program: '',
  department: '',
  website: '',
  // Filled in when a university is picked from the search
  rorId: '',
  usFigures: null,
  detailsLink: '',
  status: 'wishlist',
  category: '',
  applicationDeadline: '',
  documentDeadline: '',
  interviewDate: '',
  decisionDate: '',
  tuitionUSD: '',
  appFee: '',
  livingUSD: '',
  otherUSD: '',
  programYears: '',
  // GRE – requirement for this college
  greRequired: 'required',
  greCutoffTotal: '',
  greCutoffVerbal: '',
  greCutoffQuant: '',
  greCutoffAWA: '',
  greWaiverAvailable: false,
  // English tests – multiple allowed (TOEFL, IELTS, Duolingo…)
  englishTests: [],
  // SOP / LOR / Transcript
  sopStatus: 'not-started',
  lorRequired: '',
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
  const { colleges, recommenders } = useStore()
  const [form, setForm] = useState(EMPTY_FORM)

  const [lookup, setLookup] = useState(null) // null | 'loading' | 'done' | 'error'
  const [listOpen, setListOpen] = useState(false)
  const lookupCtrl = useRef(null)

  useEffect(() => {
    lookupCtrl.current?.abort()
    setLookup(null)
    if (open) {
      setForm(initial ? { ...EMPTY_FORM, ...initial } : EMPTY_FORM)
    }
  }, [open, initial])

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  // ── University lookup ─────────────────────────────────────────────────────
  const handlePick = async ({ rorId, name }) => {
    lookupCtrl.current?.abort()
    const ctrl = new AbortController()
    lookupCtrl.current = ctrl
    setForm((f) => ({ ...f, name, rorId, usFigures: null }))
    setLookup('loading')
    try {
      const details = await getUniversity(rorId, ctrl.signal)
      if (ctrl.signal.aborted) return
      setForm((f) => ({ ...f, ...details }))
      setLookup('done')
      if (details.country === 'USA') {
        // A bonus: the form is already filled, so a failure here is not an error
        const usFigures = await getUSFigures(details, ctrl.signal).catch(() => null)
        if (!ctrl.signal.aborted) setForm((f) => ({ ...f, usFigures }))
      }
    } catch {
      if (!ctrl.signal.aborted) setLookup('error')
    }
  }

  // ── English test helpers ──────────────────────────────────────────────────
  const addEnglishTest = () => {
    set('englishTests', [...(form.englishTests ?? []), { type: 'TOEFL', required: 'required', cutoffScore: '', sectionCutoffs: {} }])
  }

  const setEnglishTest = (i, field, val) => {
    const next = [...(form.englishTests ?? [])]
    next[i] = { ...next[i], [field]: val }
    set('englishTests', next)
  }

  const setSectionCutoff = (i, section, val) => {
    const next = [...(form.englishTests ?? [])]
    next[i] = { ...next[i], sectionCutoffs: { ...(next[i].sectionCutoffs ?? {}), [section]: val } }
    set('englishTests', next)
  }

  const removeEnglishTest = (i) => {
    const next = [...(form.englishTests ?? [])]
    next.splice(i, 1)
    set('englishTests', next)
  }

  // ── LOR helpers ───────────────────────────────────────────────────────────
  const setLorRequired = (val) => {
    const n = val === '' ? '' : Math.max(1, Math.min(20, Number(val)))
    setForm((f) => {
      const existing = f.lors ?? []
      // Pad up to n slots with blanks; never remove existing entries
      const next = n === '' ? existing : [
        ...existing,
        ...Array.from({ length: Math.max(0, n - existing.length) }, () => ({ name: '', status: 'not-asked' }))
      ]
      return { ...f, lorRequired: n, lors: next }
    })
  }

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
        <Dialog.Content className="dialog-content wide" aria-describedby="college-form-desc"
          onEscapeKeyDown={(e) => { if (listOpen) e.preventDefault() }}
        >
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
              : 'Search for a college and its location, website and logo are filled in for you.'}
          </p>

          <form onSubmit={handleSubmit}>
            {/* ── Basic Info ─────────────────────────────── */}
            <div className="form-section-title" style={{ borderTop: 'none', paddingTop: 0 }}>
              Basic Info
            </div>
            <div className="form-grid" style={{ marginBottom: 4 }}>
              <Field label="University Name" colSpan={2}>
                <UniversitySearch
                  id="college-name"
                  value={form.name}
                  onChange={(name) => set('name', name)}
                  onPick={handlePick}
                  onOpenChange={setListOpen}
                />
                <span className="field-hint" role="status">
                  {lookup === 'loading' && 'Filling in the details…'}
                  {lookup === 'done' && 'Location and website filled in. Change anything that looks wrong.'}
                  {lookup === 'error' && "Couldn't load the details. Please fill them in yourself."}
                </span>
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
              <Field label="State / Region">
                <input
                  id="college-state"
                  className="input"
                  placeholder="e.g. PA"
                  value={form.state_}
                  onChange={(e) => set('state_', e.target.value)}
                />
              </Field>
              <Field label="Country">
                <input
                  id="college-country"
                  className="input"
                  placeholder="e.g. USA"
                  value={form.country}
                  onChange={(e) => set('country', e.target.value)}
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
              <Field label="Living Costs per Year (USD)">
                <input
                  id="college-living"
                  type="number"
                  className="input"
                  placeholder="Rent, food, transport"
                  value={form.livingUSD}
                  onChange={(e) => set('livingUSD', e.target.value)}
                />
              </Field>
              <Field label="Other Costs per Year (USD)">
                <input
                  id="college-other"
                  type="number"
                  className="input"
                  placeholder="Insurance, books, flights"
                  value={form.otherUSD}
                  onChange={(e) => set('otherUSD', e.target.value)}
                />
              </Field>
              <Field label="Length in Years">
                <input
                  id="college-years"
                  type="number"
                  min={0.5}
                  step={0.5}
                  className="input"
                  placeholder="2 if left empty"
                  value={form.programYears}
                  onChange={(e) => set('programYears', e.target.value)}
                />
              </Field>
              {form.usFigures && (
                <div style={{ gridColumn: 'span 2' }}>
                  <USFigures figures={form.usFigures} onUseTuition={(t) => set('tuitionUSD', String(t))} />
                </div>
              )}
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

            {/* ── English Proficiency ──────────────────────── */}
            <div className="form-section-title">English Proficiency Tests</div>
            <div style={{ marginBottom: 12 }}>
              {(form.englishTests ?? []).map((test, i) => {
                const isIELTS    = test.type === 'IELTS'
                const isDuolingo = test.type === 'Duolingo'
                const isPTE      = test.type === 'PTE'
                const scoreLabel =
                  isIELTS    ? 'Total Min. Score (out of 9)'
                  : isDuolingo ? 'Min. Duolingo Score'
                  : isPTE      ? 'Total Min. PTE Score'
                  : 'Total Min. TOEFL Score (out of 120)'
                const scorePlaceholder =
                  isIELTS ? 'e.g. 7.0' : isDuolingo ? 'e.g. 120' : isPTE ? 'e.g. 65' : 'e.g. 100'
                const scoreStep    = isIELTS ? '0.5' : '1'
                const hasSections  = !isDuolingo
                const sectionStep  = isIELTS ? '0.5' : '1'
                const sections = isPTE
                  ? [{ key: 'reading', label: 'Reading', ph: 'e.g. 52' }, { key: 'listening', label: 'Listening', ph: 'e.g. 50' }, { key: 'writing', label: 'Writing', ph: 'e.g. 58' }, { key: 'speaking', label: 'Speaking', ph: 'e.g. 59' }]
                  : isIELTS
                  ? [{ key: 'reading', label: 'Reading', ph: 'e.g. 6.5' }, { key: 'listening', label: 'Listening', ph: 'e.g. 6.5' }, { key: 'writing', label: 'Writing', ph: 'e.g. 6.5' }, { key: 'speaking', label: 'Speaking', ph: 'e.g. 6.5' }]
                  : [{ key: 'reading', label: 'Reading', ph: 'e.g. 19' }, { key: 'listening', label: 'Listening', ph: 'e.g. 19' }, { key: 'writing', label: 'Writing', ph: 'e.g. 19' }, { key: 'speaking', label: 'Speaking', ph: 'e.g. 19' }]
                const sc = test.sectionCutoffs ?? {}
                const showScores = test.required !== 'not-required'
                return (
                  <div
                    key={i}
                    style={{
                      background: 'color-mix(in srgb, var(--bg-elevated) 60%, transparent)',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: '12px 12px 10px',
                      marginBottom: 10,
                    }}
                  >
                    {/* Test type + required + remove */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'end' }}>
                      <Field label="Test Type">
                        <select
                          id={`eng-test-type-${i}`}
                          className="input select-native"
                          value={test.type}
                          onChange={(e) => setEnglishTest(i, 'type', e.target.value)}
                        >
                          <option value="TOEFL">TOEFL</option>
                          <option value="IELTS">IELTS</option>
                          <option value="Duolingo">Duolingo English Test</option>
                          <option value="PTE">PTE Academic</option>
                        </select>
                      </Field>
                      <Field label="Required by College">
                        <select
                          id={`eng-test-required-${i}`}
                          className="input select-native"
                          value={test.required}
                          onChange={(e) => setEnglishTest(i, 'required', e.target.value)}
                        >
                          {REQ_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </Field>
                      <button
                        type="button"
                        id={`remove-eng-test-${i}`}
                        className="btn-icon btn-icon-ghost"
                        title="Remove test"
                        onClick={() => removeEnglishTest(i)}
                        style={{ color: 'var(--danger)', flexShrink: 0, marginBottom: 1 }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {showScores && (
                      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {/* Total score */}
                        <Field label={scoreLabel}>
                          <input
                            id={`eng-test-score-${i}`}
                            type="number"
                            step={scoreStep}
                            className="input"
                            placeholder={scorePlaceholder}
                            value={test.cutoffScore}
                            onChange={(e) => setEnglishTest(i, 'cutoffScore', e.target.value)}
                          />
                        </Field>

                        {/* Section cutoffs */}
                        {hasSections && (
                          <div>
                            <div className="label" style={{ marginBottom: 6 }}>
                              Section Minimums <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'var(--text-muted)' }}>(optional)</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                              {sections.map(({ key, label, ph }) => (
                                <div key={key}>
                                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
                                  <input
                                    id={`eng-sec-${i}-${key}`}
                                    type="number"
                                    step={sectionStep}
                                    className="input"
                                    placeholder={ph}
                                    value={sc[key] ?? ''}
                                    onChange={(e) => setSectionCutoff(i, key, e.target.value)}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
              <button
                type="button"
                id="add-eng-test-btn"
                className="btn btn-ghost btn-sm"
                onClick={addEnglishTest}
                style={{ marginTop: 4 }}
              >
                <Plus size={13} />
                Add Test
              </button>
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
              <Field label="LORs Required by College">
                <input
                  id="lor-required-count"
                  type="number"
                  min={1}
                  max={20}
                  className="input"
                  placeholder="e.g. 3"
                  value={form.lorRequired}
                  onChange={(e) => setLorRequired(e.target.value)}
                />
              </Field>
            </div>

            {/* LOR dynamic rows */}
            <div style={{ marginBottom: 12 }}>
              <div className="label" style={{ marginBottom: 8 }}>Letters of Recommendation</div>
              <datalist id="known-recommenders">
                {listRecommenders(recommenders, colleges).map((p) => <option key={p.name} value={p.name} />)}
              </datalist>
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
                    list="known-recommenders"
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
