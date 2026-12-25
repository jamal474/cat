import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../store/StoreContext.jsx'
import { CLIENT_ID, DriveError, deleteFile, findFiles, loadGoogle, signIn } from './drive.js'
import { fingerprint, toShared } from './merge.js'
import { syncOnce } from './syncOnce.js'

const KEY = 'cat-drive' // { token, expiresAt, lastSync } while connected
const PREVIEW_KEY = 'cat-drive-preview'

const AFTER_EDIT = 4000 // wait for a pause in editing
const REFRESH = 60000 // look for changes from other devices while the page is open

/**
 * Google only lets listed test accounts in until the app is published there.
 * Until then, sync shows up only after visiting /backup?drive=on once.
 * Set to true after publishing.
 */
const OPEN_TO_EVERYONE = false

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

function save(value) {
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value))
    else localStorage.removeItem(KEY)
  } catch { /* sync still works until the page is closed */ }
}

function isAvailable() {
  if (!CLIENT_ID) return false
  if (OPEN_TO_EVERYONE || readSaved()) return true
  try {
    if (new URLSearchParams(window.location.search).get('drive') === 'on') localStorage.setItem(PREVIEW_KEY, '1')
    return !!localStorage.getItem(PREVIEW_KEY)
  } catch {
    return false
  }
}

const SyncContext = createContext(null)
export const useSync = () => useContext(SyncContext)

export function SyncProvider({ children }) {
  const store = useStore()
  const { applyShared } = store
  const [available] = useState(isAvailable)
  const [connection, setConnection] = useState(readSaved)
  const [status, setStatus] = useState('idle') // idle | syncing | paused | offline | error
  const [message, setMessage] = useState('')

  const latest = useRef({ store, connection })
  useEffect(() => { latest.current = { store, connection } })

  const remember = useCallback((next) => {
    latest.current = { ...latest.current, connection: next }
    save(next)
    setConnection(next)
  }, [])

  const running = useRef(false)
  const synced = useRef(null) // fingerprint of the data at the last sync

  const syncNow = useCallback(async () => {
    const { connection: conn } = latest.current
    if (!conn || running.current) return
    if (!conn.token || conn.expiresAt < Date.now()) {
      setStatus('paused')
      return
    }
    running.current = true
    setStatus('syncing')
    try {
      const merged = await syncOnce(conn.token, toShared(latest.current.store))
      if (!latest.current.connection) return // disconnected meanwhile
      applyShared(merged)
      synced.current = fingerprint(merged)
      remember({ ...latest.current.connection, lastSync: Date.now() })
      setStatus('idle')
      setMessage('')
    } catch (err) {
      if (!latest.current.connection) return
      if (err instanceof DriveError && err.kind === 'signin') {
        remember({ ...latest.current.connection, token: null })
        setStatus('paused')
      } else {
        setStatus(err.kind === 'offline' ? 'offline' : 'error')
        setMessage(err.message)
      }
    } finally {
      running.current = false
    }
  }, [applyShared, remember])

  /** Has to run straight from a click, or the browser blocks Google's window. */
  const connect = useCallback(async () => {
    setMessage('')
    try {
      const again = !!latest.current.connection
      const session = await signIn({ again })
      remember({ ...latest.current.connection, ...session })
      await syncNow()
    } catch (err) {
      setMessage(err.message)
    }
  }, [remember, syncNow])

  const disconnect = useCallback(async ({ deleteCopy = false } = {}) => {
    const { token } = latest.current.connection ?? {}
    if (deleteCopy) {
      try {
        for (const file of await findFiles(token)) await deleteFile(token, file.id)
      } catch (err) {
        setMessage(`${err.message} The copy in Google Drive wasn't deleted, so sync is still on.`)
        return
      }
    }
    remember(null)
    synced.current = null
    setStatus('idle')
    setMessage('')
  }, [remember])

  // When to sync: on opening the page, on coming back to it, and every minute
  const connected = !!connection
  useEffect(() => {
    if (!connected) return
    syncNow()
    loadGoogle().catch(() => {}) // ready for when the session has to be renewed
    const check = () => { if (document.visibilityState === 'visible') syncNow() }
    const timer = setInterval(check, REFRESH)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('online', check)
    }
  }, [connected, syncNow])

  // And shortly after every edit
  const { colleges, scholarships, recommenders, profile, profileUpdatedAt, deleted } = store
  useEffect(() => {
    if (!connected) return
    const timer = setTimeout(() => {
      const shared = toShared({ colleges, scholarships, recommenders, profile, profileUpdatedAt, deleted })
      if (fingerprint(shared) !== synced.current) syncNow()
    }, AFTER_EDIT)
    return () => clearTimeout(timer)
  }, [connected, syncNow, colleges, scholarships, recommenders, profile, profileUpdatedAt, deleted])

  // Another tab connected or disconnected
  useEffect(() => {
    const onStorage = (e) => { if (e.key === KEY) setConnection(readSaved()) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(
    () => ({ available, connected, status, message, lastSync: connection?.lastSync, connect, disconnect, syncNow }),
    [available, connected, status, message, connection?.lastSync, connect, disconnect, syncNow]
  )
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>
}
