import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Moon, Sun, Table, Trash2, Upload } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import SettingRow from './SettingRow.jsx'
import SyncRow from './SyncRow.jsx'
import { useSync } from '../../sync/SyncContext.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import { downloadBackup, mergeBackup, readBackup } from '../../utils/backup.js'
import { showToast } from '../../utils/toast.js'
import { setTheme, useTheme } from '../../utils/theme.js'
import { isInstalled, useInstall } from '../../pwa/install.js'

const REPO = 'https://github.com/jamal474/cat'

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const describe = ({ colleges, scholarships }) =>
  `${plural(colleges.length, 'college')} and ${plural(scholarships.length, 'scholarship')}`

export default function SettingsPage() {
  const { colleges, scholarships, recommenders, profile, lastBackupAt, markBackedUp, replaceAll, withUndo } = useStore()
  const { connected } = useSync()
  const theme = useTheme()
  const install = useInstall()
  const fileRef = useRef(null)
  const [incoming, setIncoming] = useState(null)
  const [message, setMessage] = useState(null) // { text, error? }
  const [confirm, setConfirm] = useState(null) // null | 'replace' | 'delete'

  const current = { colleges, scholarships, recommenders, profile }
  const isEmpty = colleges.length + scholarships.length === 0

  const handleExport = () => {
    downloadBackup(current)
    markBackedUp()
    showToast({ text: 'Backup saved to your downloads' })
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
    <div style={{ maxWidth: 760 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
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

      <section className="settings-card">
        <h2>This app</h2>
        <SettingRow title="Theme">
          <div className="segmented" role="group" aria-label="Theme">
            <button id="theme-dark" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}><Moon size={13} /> Dark</button>
            <button id="theme-light" aria-pressed={theme === 'light'} onClick={() => setTheme('light')}><Sun size={13} /> Light</button>
          </div>
        </SettingRow>
        {!isInstalled() && (
          <SettingRow
            title="Install CAT"
            text={install
              ? 'Opens in its own window and works offline.'
              : "To open it like an app, look for Install in your browser's menu. On an iPhone, choose Share, then Add to Home Screen."}
          >
            {install && <button className="btn btn-ghost" id="install-app" onClick={install}><Download size={14} /> Install app</button>}
          </SettingRow>
        )}
      </section>

      <section className="settings-card">
        <h2>Your data</h2>
        <SyncRow />
        <SettingRow
          title="Backup"
          text={<>
            {isEmpty ? 'One file with everything in it. Nothing to save yet.' : `One file with ${describe(current)}, including your notes.`}
            {lastBackupAt && ` Last one: ${new Date(lastBackupAt).toLocaleDateString()}.`}
            {' '}You can open it in another browser too.
          </>}
        >
          <button className="btn btn-ghost" id="export-backup" disabled={isEmpty} onClick={handleExport}><Download size={14} /> Download</button>
          <button className="btn btn-ghost" id="import-backup" onClick={() => fileRef.current.click()}><Upload size={14} /> Restore</button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={handleFile} />
        </SettingRow>
        {incoming && (
          <div className="setting-choice" role="status">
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
        )}
        <SettingRow title="Import from a spreadsheet" text="Bring in the list you already have in Excel or Google Sheets.">
          <Link className="btn btn-ghost" to="/import"><Table size={14} /> Import colleges</Link>
        </SettingRow>
        <SettingRow title="Delete everything" text={`Removes all your data from this browser${connected ? ', and from your other synced devices' : ''}.`}>
          <button className="btn btn-danger" id="delete-all" disabled={isEmpty} onClick={() => setConfirm('delete')}>
            <Trash2 size={14} /> Delete all data
          </button>
        </SettingRow>
      </section>

      <footer className="settings-footer">
        <span>CAT v{__APP_VERSION__}</span>
        <a href={`${REPO}/releases`} target="_blank" rel="noopener noreferrer">What&apos;s new</a>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <a href={REPO} target="_blank" rel="noopener noreferrer">Source code</a>
      </footer>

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
