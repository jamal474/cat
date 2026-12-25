import { useRef } from 'react'

/** The latest value from while something was open, so its words don't change as it fades out. */
export function useWhileOpen(open, value) {
  const kept = useRef(value)
  if (open) kept.current = value
  return kept.current
}
