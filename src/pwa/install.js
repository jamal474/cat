import { useSyncExternalStore } from 'react'

let prompt = null
const listeners = new Set()
const setPrompt = (next) => {
  prompt = next
  listeners.forEach((fn) => fn())
}

/** Call once at startup: the browser may offer installing before React is ready. */
export function startPWA() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    setPrompt(e)
  })
  window.addEventListener('appinstalled', () => setPrompt(null))
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      .catch((err) => console.error('Offline support is off:', err))
  }
}

/** Returns a function that installs the app, or null where that isn't possible. */
export function useInstall() {
  const current = useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn) },
    () => prompt
  )
  return current && (async () => {
    await current.prompt()
    setPrompt(null) // each prompt works once
  })
}
