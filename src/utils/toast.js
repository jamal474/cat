import { useSyncExternalStore } from 'react'

// A toast is for something you can undo or act on, or that you couldn't
// otherwise see worked. Everything else stays quiet.

let current = null
let count = 0
const listeners = new Set()
const set = (next) => {
  current = next
  listeners.forEach((fn) => fn())
}

/**
 * Shows a short message at the bottom, in place of any other.
 *
 *  text      what happened
 *  icon      'done' | 'delete' | 'refresh' | 'cat'
 *  action    { label, run } a button, such as Undo
 *  sticky    stays until it is closed. Otherwise it goes after 10 seconds
 *            with a button, or 4 without
 *
 * Returns an id for dismissToast.
 */
export function showToast({ text, icon = 'done', action, sticky = false }) {
  count += 1
  set({ id: count, text, icon, action, seconds: sticky ? null : action ? 10 : 4 })
  return count
}

/** The one celebration in the app: a college has just become Admitted. */
export function cheerIfAdmitted(college, updates) {
  if (college.status === 'admitted' || updates.status !== 'admitted') return
  showToast({ text: `You got into ${updates.name ?? college.name}!`, icon: 'cat' })
}

/** Closes the toast. With an id, only if that one is still showing. */
export function dismissToast(id) {
  if (current && (id === undefined || current.id === id)) set(null)
}

export const useToast = () =>
  useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, () => current)
