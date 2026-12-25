import { useState, useEffect, useMemo } from 'react'
import { createSampleData } from '../utils/sampleData.js'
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
    update(id, updates) {
      setState((prev) => ({
        ...prev,
        [key]: prev[key].map((item) =>
          item.id === id ? { ...item, ...updates, updatedAt: Date.now() } : item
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
    const colleges = listActions(setState, 'colleges')
    const scholarships = listActions(setState, 'scholarships')
    const recommenders = listActions(setState, 'recommenders')
    return {
      addCollege: colleges.add,
      updateCollege: colleges.update,
      deleteCollege: colleges.remove,
      addScholarship: scholarships.add,
      updateScholarship: scholarships.update,
      deleteScholarship: scholarships.remove,
      addRecommender: recommenders.add,
      updateRecommender: recommenders.update,
      deleteRecommender: recommenders.remove,

      updateProfile: (updates) =>
        setState((prev) => ({ ...prev, profile: { ...prev.profile, ...updates } })),

      /** Swap in a whole new set of data (restoring a backup, or starting over). */
      replaceAll: (next) => setState(normalizeState(next)),

      addSampleData() {
        const sample = createSampleData()
        setState((prev) => ({
          ...prev,
          colleges: [...prev.colleges, ...sample.colleges],
          scholarships: [...prev.scholarships, ...sample.scholarships],
        }))
      },
      removeSampleData() {
        setState((prev) => ({
          ...prev,
          colleges: prev.colleges.filter((c) => !c.sample),
          scholarships: prev.scholarships.filter((s) => !s.sample),
        }))
      },
    }
  }, [])

  return { ...state, saveFailed, ...actions }
}
