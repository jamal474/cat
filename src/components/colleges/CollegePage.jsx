import React, { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Copy, ExternalLink, Pencil, Trash2,
  Calendar, DollarSign, Globe, MapPin,
  FileText, BookOpen, Plane, Trophy, Linkedin, Users, Link2, Layers,
} from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import CollegeLogo from './CollegeLogo.jsx'
import StatusBadge from './StatusBadge.jsx'
import CollegeForm from './CollegeForm.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import RichEditor from '../shared/RichEditor.jsx'
import USFigures from './USFigures.jsx'
import ScoreCheck from './ScoreCheck.jsx'
import CostPanel from './CostPanel.jsx'
import Essays from './Essays.jsx'
import Checklist from './Checklist.jsx'
import CollegeTimeline from './CollegeTimeline.jsx'
import { formatDate } from '../../utils/dates.js'
import { copyCollege } from '../../utils/copyCollege.js'
import { cheerIfAdmitted } from '../../utils/toast.js'
import { compareScores } from '../../utils/scores.js'

const SOP_LABELS = {
  'not-started': 'Not Started',
  drafting:      'Drafting',
  final:         'Final Draft',
  submitted:     'Submitted',
}

const TRANSCRIPT_LABELS = {
  'not-requested': 'Not Requested',
  requested:       'Requested',
  sent:            'Sent',
  verified:        'Verified / Received',
}

const LOR_LABELS = {
  'not-asked':  'Not Asked',
  asked:        'Asked',
  submitted:    'Submitted',
}

const REQ_LABELS = {
  'required':     'Required',
  'optional':     'Optional',
  'not-required': 'Not Required',
}

const REQ_COLORS = {
  'required':     'var(--text-primary)',
  'optional':     'var(--warning)',
  'not-required': 'var(--text-muted)',
}

const CATEGORY_META = {
  ambitious: { label: 'Ambitious', color: 'var(--c-ambitious)' },
  target:    { label: 'Target',    color: 'var(--c-target)' },
  safe:      { label: 'Safe',      color: 'var(--c-safe)' },
}

function Val({ children, empty = '—' }) {
  if (!children && children !== 0)
    return <span className="cds-field__val empty">{empty}</span>
  return <span className="cds-field__val">{children}</span>
}

function SectionTitle({ icon: Icon, label }) {
  return (
    <div className="cds-section-title flex items-center gap-2">
      {Icon && <Icon size={11} />}
      {label}
    </div>
  )
}

function lorColor(status) {
  if (status === 'submitted') return 'var(--accent)'
  if (status === 'asked') return 'var(--warning)'
  return 'var(--text-muted)'
}

export default function CollegePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { colleges, addCollege, updateCollege, deleteCollege, withUndo } = useStore()

  const college = colleges.find((c) => c.id === id)

  const [formOpen, setFormOpen]       = useState(false)
  const [deleteOpen, setDeleteOpen]   = useState(false)
  const [leaving, setLeaving]         = useState(false)
  const [draft, setDraft]             = useState(null) // a copy of this college being filled in

  // Without this, deleting would flash "College not found" on the way out
  if (!college && leaving) return null

  if (!college) {
    return (
      <div style={{ padding: 40, color: 'var(--text-muted)' }}>
        College not found.{' '}
        <Link to="/colleges" style={{ color: 'var(--accent)' }}>
          Go back
        </Link>
      </div>
    )
  }

  const handleUpdate = (data) => {
    updateCollege(id, data)
    cheerIfAdmitted(college, data)
  }

  const handleDelete = () => {
    setLeaving(true)
    withUndo(`Deleted ${college.name}`, () => deleteCollege(id))
    navigate('/colleges')
  }

  const handleNotesChange = (json) => {
    updateCollege(id, { notes: json })
  }

  const {
    name, program, city, state_, country, department, website, detailsLink, status, category, ranking,
    applicationDeadline, documentDeadline, interviewDate, decisionDate,
    tuitionUSD, appFee, scholarshipAvailable, usFigures,
    greRequired, greCutoffTotal, greCutoffVerbal, greCutoffQuant, greCutoffAWA, greWaiverAvailable,
    testType, testRequired, testCutoffScore, englishTests,
    sopStatus, lors, lorCount, lorStatuses, lorRequired, transcriptStatus,
    visaNotes, notes, contacts, specializations,
  } = college

  // Support both new (englishTests array) and legacy single-test data
  const engTestList = (englishTests && englishTests.length > 0)
    ? englishTests
    : (testType ? [{ type: testType, required: testRequired ?? 'required', cutoffScore: testCutoffScore ?? '' }] : [])

  const hasMinimums = compareScores(college).status !== null

  // Support both new (lors array) and legacy (lorCount + lorStatuses) data
  const lorList = lors ?? (lorStatuses ?? Array(lorCount ?? 2).fill('not-asked')).map((s) => ({ name: '', status: s }))

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/colleges">Colleges</Link>
        <span className="breadcrumb-sep">/</span>
        <span style={{ color: 'var(--text-primary)' }}>{name}</span>
      </div>

      {/* Page header */}
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <CollegeLogo college={college} size={40} />
            <h1 className="page-title" style={{ fontSize: 26 }}>{name}</h1>
            {ranking && (
              <span
                title="University ranking"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--accent)',
                  background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
                  borderRadius: 6,
                  padding: '3px 9px',
                  flexShrink: 0,
                }}
              >
                <Trophy size={11} />
                Rank #{ranking}
              </span>
            )}
            <StatusBadge status={status} />
            {category && CATEGORY_META[category] && (
              <span
                className="badge"
                style={{
                  background: `color-mix(in srgb, ${CATEGORY_META[category].color} 13%, transparent)`,
                  color: CATEGORY_META[category].color,
                }}
              >
                {CATEGORY_META[category].label}
              </span>
            )}
          </div>
          <div className="page-subtitle">
            {[program, department].filter(Boolean).join(' · ')}
          </div>
        </div>
        <div className="page-actions">
          {detailsLink && (
            <a
              href={detailsLink.startsWith('http') ? detailsLink : `https://${detailsLink}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
              id="college-details-link"
            >
              <Link2 size={13} /> Details
            </a>
          )}
          {website && (
            <a
              href={website.startsWith('http') ? website : `https://${website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
              id="college-website-link"
            >
              <ExternalLink size={13} /> Website
            </a>
          )}
          <button
            className="btn btn-ghost btn-sm"
            id="edit-college-page-btn"
            onClick={() => setFormOpen(true)}
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            className="btn btn-ghost btn-sm"
            id="copy-college-btn"
            title="Add another program at this college"
            onClick={() => setDraft(copyCollege(college))}
          >
            <Copy size={13} /> Copy
          </button>
          <button
            className="btn btn-danger btn-sm"
            id="delete-college-page-btn"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="college-page">
        {/* ── Left sidebar: metadata */}
        <div className="college-detail-sidebar">

          {/* Location & Dates */}
          <div className="cds-section">
            <SectionTitle icon={MapPin} label="Location" />
            <div className="cds-field">
              <div className="cds-field__key">City / State / Country</div>
              <Val>{[city, state_, country].filter(Boolean).join(', ')}</Val>
            </div>
            {ranking && (
              <div className="cds-field">
                <div className="cds-field__key">University Ranking</div>
                <span
                  className="cds-field__val"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    color: 'var(--accent)',
                    fontWeight: 700,
                  }}
                >
                  <Trophy size={11} />
                  #{ranking}
                </span>
              </div>
            )}
          </div>

          <div className="cds-section">
            <SectionTitle icon={Calendar} label="Important Dates" />
            <div className="cds-field">
              <div className="cds-field__key">Application Deadline</div>
              <Val>{formatDate(applicationDeadline)}</Val>
            </div>
            <div className="cds-field">
              <div className="cds-field__key">Document Deadline</div>
              <Val>{formatDate(documentDeadline)}</Val>
            </div>
            <div className="cds-field">
              <div className="cds-field__key">Interview Date</div>
              <Val>{formatDate(interviewDate)}</Val>
            </div>
            <div className="cds-field">
              <div className="cds-field__key">Decision Date</div>
              <Val>{formatDate(decisionDate)}</Val>
            </div>
          </div>

          {/* Financials */}
          <div className="cds-section">
            <SectionTitle icon={DollarSign} label="Financials" />
            <div className="cds-field">
              <div className="cds-field__key">Annual Tuition</div>
              <Val>{tuitionUSD ? `$${Number(tuitionUSD).toLocaleString()}` : null}</Val>
            </div>
            <div className="cds-field">
              <div className="cds-field__key">Application Fee</div>
              <Val>{appFee ? `$${Number(appFee)}` : null}</Val>
            </div>
            <div className="cds-field">
              <div className="cds-field__key">Scholarship</div>
              <Val>{scholarshipAvailable ? '✓ Available' : 'Not available'}</Val>
            </div>
            <USFigures figures={usFigures} />
          </div>

          {/* GRE */}
          <div className="cds-section">
            <SectionTitle icon={BookOpen} label="GRE" />
            <div className="cds-field">
              <div className="cds-field__key">Required</div>
              <span
                className="cds-field__val"
                style={{ color: REQ_COLORS[greRequired ?? 'required'], fontWeight: 600 }}
              >
                {REQ_LABELS[greRequired ?? 'required']}
              </span>
            </div>
            {(greRequired ?? 'required') !== 'not-required' && (
              <div className="cds-field">
                <div className="cds-field__key">Cutoff · Total / V / Q / AWA</div>
                <span className="cds-field__val" style={{ fontFamily: 'monospace', fontSize: 13 }}>
                  {[greCutoffTotal, greCutoffVerbal, greCutoffQuant, greCutoffAWA].some(Boolean)
                    ? `${greCutoffTotal || '?'} · ${greCutoffVerbal || '?'} · ${greCutoffQuant || '?'} · ${greCutoffAWA || '?'}`
                    : <span className="empty" style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: 12 }}>No cutoff set</span>}
                </span>
              </div>
            )}
            {greWaiverAvailable && (
              <div style={{ fontSize: 11, color: 'var(--accent)', marginTop: 4 }}>✓ Waiver available</div>
            )}
          </div>

          {/* English tests */}
          <div className="cds-section">
            <SectionTitle icon={Globe} label="English Proficiency Tests" />
            {engTestList.length === 0 ? (
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>None added</span>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {engTestList.map((t, i) => {
                  const sc = t.sectionCutoffs ?? {}
                  const hasSections = t.type !== 'Duolingo'
                  const sectionKeys = ['reading', 'listening', 'writing', 'speaking']
                  const anySections = hasSections && sectionKeys.some((k) => sc[k])
                  return (
                    <div
                      key={i}
                      style={{
                        background: 'color-mix(in srgb, var(--bg-elevated) 50%, transparent)',
                        border: '1px solid var(--border)',
                        borderRadius: 7,
                        padding: '8px 10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: (t.cutoffScore || anySections) ? 6 : 0 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{t.type}</span>
                        <span style={{ fontSize: 11, fontWeight: 600, color: REQ_COLORS[t.required ?? 'required'] }}>
                          {REQ_LABELS[t.required ?? 'required']}
                        </span>
                      </div>
                      {(t.required ?? 'required') !== 'not-required' && t.cutoffScore && (
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: anySections ? 6 : 0 }}>
                          Total min:&nbsp;
                          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{t.cutoffScore}</span>
                        </div>
                      )}
                      {anySections && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 8px' }}>
                          {sectionKeys.map((k) => sc[k] ? (
                            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'capitalize', color: 'var(--text-muted)', minWidth: 56 }}>{k}</span>
                              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>{sc[k]}</span>
                            </div>
                          ) : null)}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="cds-section">
            <SectionTitle icon={Trophy} label="Your scores" />
            <ScoreCheck college={college} />
            {!hasMinimums && (
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Add this college&apos;s minimum scores to see how yours compare
              </span>
            )}
          </div>

          {/* SOP / LOR / Transcript */}
          <div className="cds-section">
            <SectionTitle icon={FileText} label="SOP / LOR / Transcript" />
            <div className="cds-field">
              <div className="cds-field__key">SOP Status</div>
              <Val>{SOP_LABELS[sopStatus] ?? sopStatus}</Val>
            </div>
            <div className="cds-field">
              <div className="cds-field__key">Transcript</div>
              <Val>{TRANSCRIPT_LABELS[transcriptStatus] ?? transcriptStatus}</Val>
            </div>
            <div className="cds-field">
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
                <div className="cds-field__key">Letters of Recommendation</div>
                {lorRequired && (
                  <span style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: 5,
                    padding: '1px 7px',
                    letterSpacing: '0.02em',
                  }}>
                    {lorList.filter(l => l.status === 'submitted').length} / {lorRequired} submitted
                  </span>
                )}
              </div>
              <div className="lor-list mt-1">
                {lorList.map((lor, i) => (
                  <div key={i} className="lor-item">
                    <span className="lor-label">
                      {lor.name ? lor.name : `LOR ${i + 1}`}
                    </span>
                    <span
                      className="lor-status"
                      style={{ color: lorColor(lor.status) }}
                    >
                      {LOR_LABELS[lor.status] ?? lor.status}
                    </span>
                  </div>
                ))}
                {lorList.length === 0 && (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>No LORs added</span>
                )}
              </div>
            </div>
          </div>

          {/* Visa */}
          {visaNotes && (
            <div className="cds-section">
              <SectionTitle icon={Plane} label="Visa Notes" />
              <div className="cds-field__val" style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                {visaNotes}
              </div>
            </div>
          )}

          {/* Specializations */}
          {specializations && specializations.length > 0 && (
            <div className="cds-section">
              <SectionTitle icon={Layers} label="Specializations Considered" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                {specializations.map((spec, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'color-mix(in srgb, var(--accent) 8%, transparent)',
                      border: '1px solid color-mix(in srgb, var(--accent) 22%, transparent)',
                      borderRadius: 8,
                      padding: '8px 10px',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: 'var(--text-primary)',
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {spec.name || 'Unnamed'}
                    </span>
                    {spec.link && (
                      <a
                        href={spec.link.startsWith('http') ? spec.link : `https://${spec.link}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        id={`spec-link-${i}`}
                        title={`Open program page for ${spec.name || 'specialization'}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11,
                          fontWeight: 600,
                          color: 'var(--accent)',
                          background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                          border: '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
                          borderRadius: 6,
                          padding: '3px 7px',
                          textDecoration: 'none',
                          flexShrink: 0,
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'color-mix(in srgb, var(--accent) 24%, transparent)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'color-mix(in srgb, var(--accent) 14%, transparent)'}
                      >
                        <ExternalLink size={10} />
                        View
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* People to Contact */}
          {contacts && contacts.length > 0 && (
            <div className="cds-section">
              <SectionTitle icon={Users} label="People to Contact" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                {contacts.map((c, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'color-mix(in srgb, var(--surface-2) 60%, transparent)',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: '8px 10px',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: 'var(--text-primary)',
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {c.name || 'Unnamed'}
                    </span>
                    {c.linkedin && (
                      <a
                        href={c.linkedin.startsWith('http') ? c.linkedin : `https://${c.linkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        id={`contact-linkedin-${i}`}
                        title={`Message ${c.name || 'contact'} on LinkedIn`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 12,
                          fontWeight: 600,
                          color: '#0a66c2',
                          background: 'rgba(10,102,194,0.1)',
                          border: '1px solid rgba(10,102,194,0.25)',
                          borderRadius: 6,
                          padding: '3px 8px',
                          textDecoration: 'none',
                          flexShrink: 0,
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(10,102,194,0.18)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(10,102,194,0.1)'}
                      >
                        <Linkedin size={12} />
                        Message
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Right col: Notes + Timeline ──────────────────────── */}
        <div>
          <Checklist college={college} onUpdate={handleUpdate} />
          <Essays college={college} onUpdate={handleUpdate} />
          <CostPanel college={college} />
          <div
            className="flex items-center justify-between"
            style={{ marginBottom: 14 }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Notes & Research
            </div>
          </div>
          <RichEditor
            content={notes}
            onChange={handleNotesChange}
            placeholder="Write your research notes, requirements checklist, essay ideas, professor contacts, alumni feedback…"
          />

          {/* Timeline below notes, same right column */}
          <CollegeTimeline
            college={college}
            onUpdate={(updates) => handleUpdate(updates)}
          />
        </div>
      </div>

      {/* Dialogs */}
      <CollegeForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={college}
        onSubmit={handleUpdate}
      />
      <CollegeForm
        open={!!draft}
        onOpenChange={(open) => { if (!open) setDraft(null) }}
        draft={draft}
        onSubmit={(data) => navigate(`/colleges/${addCollege(data)}`)}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete College"
        description={`Remove "${name}" and all its notes?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </div>
  )
}
