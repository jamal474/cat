import React from 'react'
import { RefreshCw } from 'lucide-react'
import { useSync } from '../../sync/SyncContext.jsx'

/** Google asks for a new confirmation about once an hour, so this is within reach on every page. */
export default function ResumeSync({ iconOnly = false }) {
  const { connected, status, connect } = useSync()
  if (!connected || status !== 'paused') return null
  return (
    <button className="btn btn-primary btn-sm resume-sync" title={iconOnly ? 'Resume sync' : undefined} aria-label="Resume sync" onClick={connect}>
      <RefreshCw size={13} />{!iconOnly && ' Resume sync'}
    </button>
  )
}
