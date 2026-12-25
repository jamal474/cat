import { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { createSampleData } from '../utils/sampleData.js'
import { applyShared } from '../sync/merge.js'
import { blankProfile, trackDeletions } from './deletions.js'
import { undoChange } from './undo.js'
import { STORAGE_KEY, emptyState, loadState, normalizeState, parseState, saveState } from './storage.js'

/** Add, update and delete for one of the lists in the state. */
function listActions(setState, key) {
  return {
    add(data) {
      const id = crypto.randomUUID()
      const now = Date.now()
      setState((prev) => ({
        ...prev,
        [key]: [...prev[key], { notes: null, ...data, id, createdAt: now, updatedAt: now }],
      }))
      return id
    },
    /** Pass { touch: false } for details filled in by the app, not by the user. */
    update(id, updates, { touch = true } = {}) {
      const now = Date.now()
      setState((prev) => ({
        ...prev,
        [key]: prev[key].map((item) =>
          item.id === id ? { ...item, ...updates, updatedAt: touch ? now : item.updatedAt } : item
        ),
      }))
    },
    remove(id) {
      setState((prev) => ({ ...prev, [key]: prev[key].filter((item) => item.id !== id) }))
    },
  }
}

export function useAppStore() {
  const [state, setState] = useState(() => loadState())
  const [saveFailed, setSaveFailed] = useState(false)
  const [undo, setUndo] = useState(null) // { label, before, at }
  const latest = useRef(state)
  useLayoutEffect(() => { latest.current = state }, [state])

  useEffect(() => {
    setSaveFailed(!saveState(state))
  }, [state])

  // Pick up changes made in another tab, so two open tabs don't undo each other
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY) return
      try {
        setState(e.newValue ? parseState(e.newValue) : emptyState)
      } catch { /* ignore a half-written value */ }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const actions = useMemo(() => {
    // Every change goes through here, so deletions are always recorded
    const change = (fn) => setState((prev) => trackDeletions(prev, fn(prev)))
    const colleges = listActions(change, 'colleges')
    const scholarships = listActions(change, 'scholarships')
    const recommenders = listActions(change, 'recommenders')
    return {
      /** Runs a change that removes something, and offers to undo it. */
      withUndo(label, change) {
        const before = latest.current
        change()
        setUndo({ label, before, at: Date.now() })
      },
      undoLast() {
        setUndo((entry) => {
          if (entry) change((now) => undoChange(entry, now))
          return null
        })
      },
      dismissUndo: () => setUndo(null),

      addCollege: colleges.add,
      updateCollege: colleges.update,
      deleteCollege: colleges.remove,
      addScholarship: scholarships.add,
      updateScholarship: scholarships.update,
      deleteScholarship: scholarships.remove,
      addRecommender: recommenders.add,
      updateRecommender: recommenders.update,
      deleteRecommender: recommenders.remove,

      /** Pass { touch: false } for what the app fills in by itself, not the user. */
      updateProfile: (updates, { touch = true } = {}) =>
        change((prev) => ({
          ...prev,
          profile: { ...prev.profile, ...updates },
          profileUpdatedAt: touch ? Date.now() : prev.profileUpdatedAt,
        })),

      /** Brings in data from the user's other devices. */
      applyShared: (shared) => setState((prev) => applyShared(prev, shared)),

      /** Swap in a whole new set of data (restoring a backup, or starting over). */
      replaceAll: (next) =>
        change((prev) => ({
          ...normalizeState(next),
          profile: { ...blankProfile(prev.profile), ...next.profile },
          profileUpdatedAt: Date.now(),
          lastBackupAt: prev.lastBackupAt,
        })),

      markBackedUp: () => change((prev) => ({ ...prev, lastBackupAt: Date.now() })),
      snoozeBackup: () =>
        change((prev) => ({ ...prev, backupSnoozedUntil: Date.now() + 7 * 86400000 })),

      addSampleData() {
        const sample = createSampleData()
        change((prev) => ({
          ...prev,
          colleges: [...prev.colleges, ...sample.colleges],
          scholarships: [...prev.scholarships, ...sample.scholarships],
        }))
      },
      removeSampleData() {
        change((prev) => ({
          ...prev,
          colleges: prev.colleges.filter((c) => !c.sample),
          scholarships: prev.scholarships.filter((s) => !s.sample),
        }))
      },
    }
  }, [])

  return { ...state, saveFailed, undo, ...actions }
}
