import React from 'react'
import { Download } from 'lucide-react'
import { useInstall } from '../../pwa/install.js'

/** Settings for the app itself, shown under the sidebar and on the More page. */
export default function AppActions() {
  const install = useInstall()
  return (
    <div className="app-actions">
      {install && (
        <button className="btn btn-ghost btn-sm" id="install-app" onClick={install}><Download size={13} /> Install app</button>
      )}
    </div>
  )
}
