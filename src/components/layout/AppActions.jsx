import React from 'react'
import { Link } from 'react-router-dom'
import { Download, Moon, RefreshCw, Sun } from 'lucide-react'
import { setTheme, useTheme } from '../../utils/theme.js'
import { useSync } from '../../sync/SyncContext.jsx'
import { useInstall } from '../../pwa/install.js'

/** Settings for the app itself, shown under the sidebar and on the More page. */
export default function AppActions() {
  const install = useInstall()
  const { connected, status, connect } = useSync()
  const theme = useTheme()
  const other = theme === 'light' ? 'dark' : 'light'
  const Icon = other === 'light' ? Sun : Moon
  return (
    <div className="app-actions">
      {connected && status === 'paused' && (
        <button className="btn btn-primary btn-sm" onClick={connect}><RefreshCw size={13} /> Resume sync</button>
      )}
      <button className="btn btn-ghost btn-sm" id="toggle-theme" onClick={() => setTheme(other)}><Icon size={13} /> {other === 'light' ? 'Light' : 'Dark'} theme</button>
      {install && (
        <button className="btn btn-ghost btn-sm" id="install-app" onClick={install}><Download size={13} /> Install app</button>
      )}
      <Link to="/privacy" className="btn btn-ghost btn-sm">Privacy</Link>
      <Link to="/terms" className="btn btn-ghost btn-sm">Terms</Link>
    </div>
  )
}
