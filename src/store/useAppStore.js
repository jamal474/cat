import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'ms-tracker-v1'

const defaultState = {
  colleges: [],
  scholarships: [],
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    return { ...defaultState, ...JSON.parse(raw) }
  } catch {
    return defaultState
  }
}

function persistState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.error('localStorage write failed:', e)
  }
}

function genId() {
  return crypto.randomUUID()
}

export function useAppStore() {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    persistState(state)
  }, [state])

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

  return {
    colleges: state.colleges,
    scholarships: state.scholarships,
    addCollege,
    updateCollege,
    deleteCollege,
    addScholarship,
    updateScholarship,
    deleteScholarship,
  }
}
