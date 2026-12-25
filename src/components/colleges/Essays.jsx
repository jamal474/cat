import React, { useState } from 'react'
import { ExternalLink, FileText, Plus, Trash2 } from 'lucide-react'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import Field from '../shared/Field.jsx'
import Modal from '../shared/Modal.jsx'
import { ESSAY_STATUS, countWords, saveVersion } from '../../utils/essays.js'

const statusLabel = (value) => ESSAY_STATUS.find((s) => s.value === value)?.label ?? 'Not started'
const asUrl = (link) => (/^https?:\/\//i.test(link) ? link : `https://${link}`)

function WordCount({ essay }) {
  const words = countWords(essay.draft)
  const limit = Number(essay.wordLimit)
  const over = limit > 0 && words > limit
  return (
    <span style={{ color: over ? 'var(--danger)' : 'var(--text-muted)' }}>
      {words}{limit > 0 && ` of ${limit}`} words{over && `, ${words - limit} over`}
    </span>
  )
}

function EssayEditor({ essay, onChange, onDelete, onClose }) {
  const [askDelete, setAskDelete] = useState(false)
  const set = (key) => (e) => onChange({ ...essay, [key]: e.target.value })
  const versions = essay.versions ?? []
  return (
    <>
      <div className="form-grid">
        <Field label="Title"><input id="essay-title" className="input" placeholder="e.g. Why this college?" value={essay.title} onChange={set('title')} /></Field>
        <Field label="Status">
          <select id="essay-status" className="input select-native" value={essay.status} onChange={set('status')}>
            {ESSAY_STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </Field>
        <Field label="Prompt" wide><textarea id="essay-prompt" className="input textarea" placeholder="Paste the question from the application" value={essay.prompt} onChange={set('prompt')} /></Field>
        <Field label="Word limit"><input id="essay-limit" type="number" min={1} className="input" value={essay.wordLimit} onChange={set('wordLimit')} /></Field>
        <Field label="Link to your document"><input id="essay-link" className="input" placeholder="Google Docs, Word online…" value={essay.link} onChange={set('link')} /></Field>
        <Field label="Draft" wide><textarea id="essay-draft" className="input textarea" style={{ minHeight: 200 }} value={essay.draft} onChange={set('draft')} /></Field>
      </div>
      <div className="flex items-center justify-between" style={{ marginTop: 8, fontSize: 12 }}>
        <WordCount essay={essay} />
        <button className="btn btn-ghost btn-sm" id="save-version" disabled={saveVersion(essay) === essay} onClick={() => onChange(saveVersion(essay))}>
          Save as a version
        </button>
      </div>
      {versions.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div className="label" style={{ marginBottom: 6 }}>Earlier versions</div>
          {versions.map((v) => (
            <details className="version" key={v.id}>
              <summary>{new Date(v.savedAt).toLocaleString()} · {countWords(v.text)} {countWords(v.text) === 1 ? 'word' : 'words'}</summary>
              <p>{v.text}</p>
              <button
                className="btn btn-ghost btn-sm"
                // Keep what's in the box as a version first, so nothing is lost
                onClick={() => onChange({ ...saveVersion(essay), draft: v.text })}
              >
                Go back to this version
              </button>
            </details>
          ))}
        </div>
      )}
      <div className="dialog-footer">
        <button className="btn btn-danger" style={{ marginRight: 'auto' }} onClick={() => setAskDelete(true)}><Trash2 size={13} /> Delete</button>
        <button className="btn btn-primary" onClick={onClose}>Done</button>
      </div>
      <ConfirmDialog open={askDelete} onOpenChange={setAskDelete} title="Delete this essay?" description="Deletes the draft and its earlier versions." confirmLabel="Delete" onConfirm={onDelete} />
    </>
  )
}

export default function Essays({ college, onUpdate }) {
  const [openId, setOpenId] = useState(null)
  const essays = college.essays ?? []
  const current = essays.find((e) => e.id === openId)

  const add = () => {
    const essay = { id: crypto.randomUUID(), title: '', prompt: '', wordLimit: '', link: '', draft: '', status: 'not-started', versions: [] }
    onUpdate({ essays: [...essays, essay] })
    setOpenId(essay.id)
  }

  return (
    <section className="card panel" id="essays">
      <div className="panel__head">
        <h2>Essays</h2>
        <button className="btn btn-ghost btn-sm" id="add-essay" onClick={add}><Plus size={13} /> Add essay</button>
      </div>
      {essays.length === 0 && <p className="text-muted" style={{ fontSize: 13 }}>Keep each essay&apos;s prompt, word limit and drafts here.</p>}
      {essays.map((essay) => (
        <div className="row-item" key={essay.id}>
          <FileText size={14} color="var(--text-muted)" />
          <button className="link-button" onClick={() => setOpenId(essay.id)}>{essay.title || 'Untitled essay'}</button>
          <WordCount essay={essay} />
          <span className="chip" style={{ marginLeft: 'auto' }}>{statusLabel(essay.status)}</span>
          {essay.link && <a href={asUrl(essay.link)} target="_blank" rel="noopener noreferrer" aria-label="Open document"><ExternalLink size={13} /></a>}
        </div>
      ))}
      <Modal open={!!current} onOpenChange={(open) => { if (!open) setOpenId(null) }} title={current?.title || 'Essay'} description="Saved as you type." wide>
        {current && (
          <EssayEditor
            essay={current}
            onChange={(next) => onUpdate({ essays: essays.map((e) => (e.id === next.id ? next : e)) })}
            onDelete={() => { onUpdate({ essays: essays.filter((e) => e.id !== current.id) }); setOpenId(null) }}
            onClose={() => setOpenId(null)}
          />
        )}
      </Modal>
    </section>
  )
}
