import { useState, useEffect, useCallback } from 'react'
import { createSampleData } from '../utils/sampleData.js'
import { STORAGE_KEY, emptyState, loadState, parseState, saveState } from './storage.js'

function genId() {
  return crypto.randomUUID()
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

  // ── Colleges ─────────────────────────────────────────────────────────────
  const addCollege = useCallback((data) => {
    setState((prev) => ({
      ...prev,
      colleges: [
        ...prev.colleges,
        {
          ...data,
          id: genId(),
          notes: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    }))
  }, [])

  const updateCollege = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      colleges: prev.colleges.map((c) =>
        c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c
      ),
    }))
  }, [])

  const deleteCollege = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      colleges: prev.colleges.filter((c) => c.id !== id),
    }))
  }, [])

  // ── Scholarships ─────────────────────────────────────────────────────────
  const addScholarship = useCallback((data) => {
    setState((prev) => ({
      ...prev,
      scholarships: [
        ...prev.scholarships,
        {
          ...data,
          id: genId(),
          notes: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    }))
  }, [])

  const updateScholarship = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      scholarships: prev.scholarships.map((s) =>
        s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s
      ),
    }))
  }, [])

  const deleteScholarship = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      scholarships: prev.scholarships.filter((s) => s.id !== id),
    }))
  }, [])

  /** Swap in a whole new set of data (restoring a backup, or starting over). */
  const replaceAll = useCallback(({ colleges, scholarships }) => {
    setState({ colleges, scholarships })
  }, [])

  const addSampleData = useCallback(() => {
    const sample = createSampleData()
    setState((prev) => ({
      colleges: [...prev.colleges, ...sample.colleges],
      scholarships: [...prev.scholarships, ...sample.scholarships],
    }))
  }, [])

  const removeSampleData = useCallback(() => {
    setState((prev) => ({
      colleges: prev.colleges.filter((c) => !c.sample),
      scholarships: prev.scholarships.filter((s) => !s.sample),
    }))
  }, [])

  return {
    colleges: state.colleges,
    scholarships: state.scholarships,
    saveFailed,
    addCollege,
    updateCollege,
    deleteCollege,
    addScholarship,
    updateScholarship,
    deleteScholarship,
    replaceAll,
    addSampleData,
    removeSampleData,
  }
}
