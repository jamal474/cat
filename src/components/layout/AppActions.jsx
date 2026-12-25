import React from 'react'
import { Download, Moon, Sun } from 'lucide-react'
import { setTheme, useTheme } from '../../utils/theme.js'
import { useInstall } from '../../pwa/install.js'

/** Settings for the app itself, shown under the sidebar and on the More page. */
export default function AppActions() {
  const install = useInstall()
  const theme = useTheme()
  const other = theme === 'light' ? 'dark' : 'light'
  const Icon = other === 'light' ? Sun : Moon
  return (
    <div className="app-actions">
      <button className="btn btn-ghost btn-sm" id="toggle-theme" onClick={() => setTheme(other)}><Icon size={13} /> {other === 'light' ? 'Light' : 'Dark'} theme</button>
      {install && (
        <button className="btn btn-ghost btn-sm" id="install-app" onClick={install}><Download size={13} /> Install app</button>
      )}
    </div>
  )
}
