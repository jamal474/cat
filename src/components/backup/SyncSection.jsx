import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cloud, RefreshCw } from 'lucide-react'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import { loadGoogle } from '../../sync/drive.js'
import { useSync } from '../../sync/SyncContext.jsx'

const time = (t) => new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function SyncSection() {
  const { available, connected, status, message, lastSync, connect, disconnect, syncNow } = useSync()
  const [confirmDelete, setConfirmDelete] = useState(false)
  if (!available) return null
  const preload = () => { loadGoogle().catch(() => {}) }

  return (
    <section className="card backup-section" id="sync">
      <h2>Sync between your devices</h2>
      {!connected ? (
        <>
          <p>
            Connect your own Google Drive, and the same colleges show up on your phone and your computer.
            CAT can only see the one file it keeps there, never your other files.{' '}
            <Link to="/privacy" style={{ color: 'var(--accent)' }}>How your data is handled</Link>
          </p>
          <button className="btn btn-primary" id="connect-drive" onPointerEnter={preload} onFocus={preload} onClick={connect}>
            <Cloud size={14} /> Connect Google Drive
          </button>
        </>
      ) : (
        <>
          <p role="status">
            {status === 'syncing' && 'Syncing…'}
            {status === 'idle' && (lastSync ? `On. Last synced ${time(lastSync)}.` : 'On.')}
            {status === 'paused' && 'Paused. Google asks you to confirm again about once an hour. Your changes are safe here until then.'}
            {status === 'offline' && 'Waiting for a connection. Your changes are safe here and sync later.'}
            {status === 'error' && 'Something needs your attention:'}
          </p>
          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            {status === 'paused' ? (
              <button className="btn btn-primary" id="resume-drive" onClick={connect}><RefreshCw size={14} /> Resume sync</button>
            ) : (
              <button className="btn btn-ghost" id="sync-now" disabled={status === 'syncing'} onClick={syncNow}><RefreshCw size={14} /> Sync now</button>
            )}
            <button className="btn btn-ghost" id="disconnect-drive" onClick={() => disconnect()}>Turn off on this device</button>
            {status !== 'paused' && (
              <button className="btn btn-danger" id="delete-drive" onClick={() => setConfirmDelete(true)}>Turn off and delete the Drive copy</button>
            )}
          </div>
        </>
      )}
      {message && <p className="field-hint" role="alert" style={{ marginTop: 10, color: 'var(--danger)' }}>{message}</p>}
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete the copy in Google Drive?"
        description="Everything stays in this browser. If another device is still syncing, turn it off there first, or it will save a new copy."
        confirmLabel="Delete the copy"
        onConfirm={() => disconnect({ deleteCopy: true })}
      />
    </section>
  )
}
