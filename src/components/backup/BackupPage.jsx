import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Table, Upload, Trash2 } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import SyncSection from './SyncSection.jsx'
import { useSync } from '../../sync/SyncContext.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import { downloadBackup, mergeBackup, readBackup } from '../../utils/backup.js'

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const describe = ({ colleges, scholarships }) =>
  `${plural(colleges.length, 'college')} and ${plural(scholarships.length, 'scholarship')}`

function Section({ title, text, children }) {
  return (
    <section className="card backup-section">
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>{children}</div>
    </section>
  )
}

export default function BackupPage() {
  const { colleges, scholarships, recommenders, profile, lastBackupAt, markBackedUp, replaceAll, withUndo } = useStore()
  const { connected } = useSync()
  const fileRef = useRef(null)
  const [incoming, setIncoming] = useState(null)
  const [message, setMessage] = useState(null) // { text, error? }
  const [confirm, setConfirm] = useState(null) // null | 'replace' | 'delete'

  const current = { colleges, scholarships, recommenders, profile }
  const isEmpty = colleges.length + scholarships.length === 0

  const handleExport = () => {
    downloadBackup(current)
    markBackedUp()
    setMessage({ text: `Backup with ${describe(current)} sent to your downloads.` })
  }

  const handleFile = async (e) => {
    const file = e.target.files[0]
    e.target.value = '' // so the same file can be chosen again
    if (!file) return
    setMessage(null)
    setIncoming(null)
    try {
      const backup = readBackup(await file.text())
      if (isEmpty) finishImport(backup, 'Restored')
      else setIncoming(backup)
    } catch (err) {
      setMessage({ text: err.message, error: true })
    }
  }

  const finishImport = (next, verb) => {
    if (isEmpty) replaceAll(next)
    else withUndo(`${verb} data`, () => replaceAll(next))
    setIncoming(null)
    setMessage({ text: `${verb}. You now have ${describe(next)}.` })
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Backup</h1>
          <div className="page-subtitle">
            {connected
              ? 'Your data is saved in this browser and synced with your Google Drive.'
              : 'Everything you add is saved only in this browser. Clearing your browsing data deletes it, so download a backup now and then.'}
          </div>
        </div>
      </div>

      {message && (
        <div className={`notice${message.error ? ' notice-danger' : ''}`} role="status">{message.text}</div>
      )}

      <SyncSection />

      <Section title="Save a backup" text={isEmpty ? 'Nothing to back up yet.' : `Downloads one file with ${describe(current)}, including your notes.${lastBackupAt ? ` Last one: ${new Date(lastBackupAt).toLocaleDateString()}.` : ''}`}>
        <button className="btn btn-primary" id="export-backup" disabled={isEmpty} onClick={handleExport}>
          <Download size={14} /> Download backup
        </button>
      </Section>

      <Section title="Restore a backup" text="Also the way to move to another browser or computer: download a backup there, then open it here.">
        {incoming ? (
          <div>
            <p>
              This file has {describe(incoming)}
              {incoming.exportedAt && `, saved on ${new Date(incoming.exportedAt).toLocaleDateString()}`}.
            </p>
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <button className="btn btn-primary" id="merge-backup" onClick={() => finishImport(mergeBackup(current, incoming), 'Added')}>
                Add to what I have
              </button>
              <button className="btn btn-danger" id="replace-backup" onClick={() => setConfirm('replace')}>Replace what I have</button>
              <button className="btn btn-ghost" onClick={() => setIncoming(null)}>Cancel</button>
            </div>
          </div>
        ) : (
          <button className="btn btn-ghost" id="import-backup" onClick={() => fileRef.current.click()}>
            <Upload size={14} /> Choose a backup file
          </button>
        )}
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={handleFile} />
      </Section>

      <Section title="Import from a spreadsheet" text="Already tracking colleges in Excel or Google Sheets? Bring them in.">
        <Link className="btn btn-ghost" to="/import"><Table size={14} /> Import colleges</Link>
      </Section>

      <Section title="Delete everything" text={`Removes all colleges, scholarships and notes from this browser${connected ? ', and from your other synced devices' : ''}.`}>
        <button className="btn btn-danger" id="delete-all" disabled={isEmpty} onClick={() => setConfirm('delete')}>
          <Trash2 size={14} /> Delete all data
        </button>
      </Section>

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(open) => { if (!open) setConfirm(null) }}
        title={confirm === 'replace' ? 'Replace what you have?' : 'Delete everything?'}
        description={`This removes ${describe(current)} from this browser${confirm === 'replace' ? ' and uses the backup file instead' : ''}.${connected ? ' It also changes your other synced devices.' : ''}`}
        confirmLabel={confirm === 'replace' ? 'Replace' : 'Delete'}
        onConfirm={() =>
          confirm === 'replace'
            ? finishImport(incoming, 'Replaced')
            : finishImport({ colleges: [], scholarships: [] }, 'Deleted')
        }
      />
    </div>
  )
}
