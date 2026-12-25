import { useEffect } from 'react'
import { dismissToast, showToast } from '../../utils/toast.js'
import { useSync } from '../../sync/SyncContext.jsx'
import { watchForUpdate } from '../../pwa/update.js'

const SEEN = 'cat-pause-seen' // so a pause is mentioned once, not on every page load

const read = () => { try { return localStorage.getItem(SEEN) } catch { return null } }
const write = (on) => {
  try {
    if (on) localStorage.setItem(SEEN, '1')
    else localStorage.removeItem(SEEN)
  } catch { /* it may be mentioned again */ }
}

/** The two toasts that come from the app itself: sync has paused, and a new version is out. */
export default function AppToasts() {
  const { connected, status, connect } = useSync()
  const paused = connected && status === 'paused'

  useEffect(() => {
    if (!paused || read()) return
    write(true)
    const id = showToast({
      text: 'Sync is paused', icon: 'refresh', sticky: true,
      action: {
        label: 'Resume',
        run: async () => {
          const problem = await connect()
          showToast(problem ? { text: problem, icon: 'refresh' } : { text: 'Synced' })
        },
      },
    })
    return () => dismissToast(id) // resumed another way
  }, [paused, connect])

  useEffect(() => {
    // Only starts with a valid sign-in, so the next pause is a new one
    if (status === 'syncing') write(false)
  }, [status])

  useEffect(() => watchForUpdate(() => showToast({
    text: 'A new version of CAT is ready', icon: 'refresh', sticky: true,
    action: { label: 'Reload', run: () => window.location.reload() },
  })), [])

  return null
}
