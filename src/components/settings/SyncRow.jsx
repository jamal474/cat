import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cloud, RefreshCw } from 'lucide-react'
import BusyIcon from '../shared/BusyIcon.jsx'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import SettingRow from './SettingRow.jsx'
import { loadGoogle } from '../../sync/drive.js'
import { useSync } from '../../sync/SyncContext.jsx'

const time = (t) => new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function SyncRow() {
  const { available, connected, status, message, lastSync, connect, disconnect, syncNow } = useSync()
  const [confirmDelete, setConfirmDelete] = useState(false)
  if (!available) return null
  const preload = () => { loadGoogle().catch(() => {}) }

  const text = connected ? (
    <span role="status">
      {status === 'syncing' && 'Syncing…'}
      {status === 'idle' && (lastSync ? `On. Last synced ${time(lastSync)}.` : 'On.')}
      {status === 'paused' && 'Paused. Google asks you to confirm again about once an hour. Your changes are safe here until then.'}
      {status === 'offline' && 'Waiting for a connection. Your changes are safe here and sync later.'}
      {status === 'error' && 'Something needs your attention:'}
    </span>
  ) : (
    <>
      Through your own Google Drive. CAT can only see the one file it keeps there, never your other files.{' '}
      <Link to="/privacy">How your data is handled</Link>
    </>
  )

  return (
    <>
      <SettingRow id="sync" title="Sync between your devices" text={<>{text}{message && <span className="setting-row__error" role="alert">{message}</span>}</>}>
        {!connected ? (
          <button className="btn btn-primary" id="connect-drive" onPointerEnter={preload} onFocus={preload} onClick={connect}>
            <Cloud size={14} /> Connect Google Drive
          </button>
        ) : status === 'paused' ? (
          <button className="btn btn-primary" id="resume-drive" onClick={connect}><RefreshCw size={14} /> Resume sync</button>
        ) : (
          <button className="btn btn-ghost" id="sync-now" disabled={status === 'syncing'} onClick={syncNow}><BusyIcon icon={RefreshCw} busy={status === 'syncing'} ok={status === 'idle'} /> Sync now</button>
        )}
      </SettingRow>
      {connected && (
        <SettingRow title="Turn off sync" text="Everything stays in this browser.">
          <button className="btn btn-ghost" id="disconnect-drive" onClick={() => disconnect()}>Turn off on this device</button>
          {status !== 'paused' && (
            <button className="btn btn-danger" id="delete-drive" onClick={() => setConfirmDelete(true)}>Turn off and delete the Drive copy</button>
          )}
        </SettingRow>
      )}
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete the copy in Google Drive?"
        description="Everything stays in this browser. If another device is still syncing, turn it off there first, or it will save a new copy."
        confirmLabel="Delete the copy"
        onConfirm={() => disconnect({ deleteCopy: true })}
      />
    </>
  )
}
