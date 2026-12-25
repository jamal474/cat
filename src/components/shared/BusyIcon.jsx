import React, { useEffect, useRef, useState } from 'react'

/** A tick that draws itself. */
export function Tick({ size = 14 }) {
  return (
    <svg className="tick" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path pathLength="1" d="M4 12.5 9.5 18 20 6.5" />
    </svg>
  )
}

/** An icon that turns while something is running, then is a tick for a moment if it worked. */
export default function BusyIcon({ icon: Icon, busy, ok = true, size = 14 }) {
  const [done, setDone] = useState(false)
  const was = useRef(busy)

  useEffect(() => {
    if (was.current === busy) return
    was.current = busy
    if (busy || !ok) {
      setDone(false)
      return
    }
    setDone(true)
  }, [busy, ok])

  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(false), 2000)
    return () => clearTimeout(timer)
  }, [done])

  return done && !busy ? <Tick size={size} /> : <Icon size={size} className={busy ? 'spin' : undefined} />
}
