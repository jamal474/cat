import React, { useEffect, useState } from 'react'

const seen = new Map() // the last number shown for each id, since the app was opened

/** A number that rolls to its new value, but only if it changed since you last saw it. */
export default function RollingNumber({ id, value }) {
  const [state, setState] = useState(() => ({ value: seen.get(id) ?? value, old: null }))
  if (state.value !== value) setState({ value, old: state.value })
  useEffect(() => { seen.set(id, value) }, [id, value])

  const { old } = state
  if (old === null) return <span className="rolling">{value}</span>
  const way = value > old ? 'up' : 'down'
  return (
    <span className="rolling" data-way={way}>
      <span key={`old-${old}`} className="rolling__old" aria-hidden="true">{old}</span>
      <span key={`new-${value}`} className="rolling__new">{value}</span>
    </span>
  )
}
