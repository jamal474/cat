import { useSyncExternalStore } from 'react'

// index.html reads the same key before the page is drawn, to avoid a flash
const KEY = 'cat-theme'
const listeners = new Set()

export const getTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

/** Shows a theme without remembering it. */
export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#ffffff' : '#111111')
  listeners.forEach((fn) => fn())
}

export function setTheme(theme) {
  // Fades from one to the other, where the browser can
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (document.startViewTransition && !still) document.startViewTransition(() => applyTheme(theme))
  else applyTheme(theme)
  try { localStorage.setItem(KEY, theme) } catch { /* only a preference */ }
}

export const useTheme = () =>
  useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, getTheme)
