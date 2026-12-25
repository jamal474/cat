import React from 'react'

/** Official US figures for a university, for reference next to your own numbers. */
export default function USFigures({ figures, onUseTuition }) {
  if (!figures) return null
  const { undergradTuition, admissionRate, undergrads, gradStudents, scorecardId } = figures
  const rows = [
    undergradTuition != null && ['Undergraduate tuition, out of state', `$${undergradTuition.toLocaleString()} / yr`],
    admissionRate != null && ['Undergraduate admission rate', `${Math.round(admissionRate * 100)}%`],
    undergrads != null && ['Undergraduates', undergrads.toLocaleString()],
    gradStudents != null && ['Graduate students', gradStudents.toLocaleString()],
  ].filter(Boolean)
  if (rows.length === 0) return null

  return (
    <div className="us-figures">
      {rows.map(([label, value]) => (
        <div key={label} className="us-figures__row">
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
      <div className="field-hint" style={{ marginTop: 6 }}>
        From the US government&apos;s{' '}
        <a href={`https://collegescorecard.ed.gov/school/?${scorecardId}`} target="_blank" rel="noopener noreferrer">
          College Scorecard
        </a>{' '}
        for {figures.name}. Master&apos;s and PhD tuition is often different, so check the program page.
      </div>
      {onUseTuition && undergradTuition != null && (
        <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => onUseTuition(undergradTuition)}>
          Use ${undergradTuition.toLocaleString()} as a tuition estimate
        </button>
      )}
    </div>
  )
}
