import React from 'react'

/** A label above an input. Wraps the input, so clicking the label focuses it. */
export default function Field({ label, hint, wide, children }) {
  return (
    <label className="field" style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}
