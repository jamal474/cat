import React, { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Upload } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import { EMPTY_COLLEGE } from '../colleges/emptyCollege.js'
import Field from '../shared/Field.jsx'
import Select from '../shared/Select.jsx'
import { FIELDS, detectDayFirst, guessColumns, isSame, parseTable, rowsToColleges } from '../../utils/spreadsheet.js'
import { lookupUniversity, searchUniversities } from '../../utils/universities.js'
import { formatDate } from '../../utils/dates.js'

const COLUMN_OPTIONS = [{ value: '', label: 'Leave out' }, ...FIELDS.map((f) => ({ value: f.key, label: f.label }))]

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Fills only what the spreadsheet left empty, and only for an exact name match. */
async function fillGaps(added, updateCollege) {
  for (const { id, college } of added) {
    if (college.website) continue
    try {
      const hits = await searchUniversities(college.name)
      const hit = hits.find((h) => h.name.toLowerCase() === college.name.trim().toLowerCase())
      if (!hit) continue
      const found = await lookupUniversity(hit.rorId)
      const gaps = Object.fromEntries(Object.entries(found).filter(([key]) => !college[key]))
      updateCollege(id, { ...gaps, rorId: hit.rorId }, { touch: false })
    } catch { /* leave this one as it is */ }
  }
}

export default function ImportPage() {
  const { colleges, addCollege, updateCollege, withUndo } = useStore()
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [table, setTable] = useState(null) // { headings, rows }
  const [columns, setColumns] = useState([])
  const [dayFirst, setDayFirst] = useState(null) // the user's answer, when it can't be worked out

  const read = (source) => {
    const [headings, ...rows] = parseTable(source)
    if (!headings || rows.length === 0) {
      setError('There should be a row of headings and at least one row below it.')
      return
    }
    setError('')
    setColumns(guessColumns(headings))
    setTable({ headings, rows })
    setDayFirst(null)
  }

  const handleFile = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (/\.(xlsx?|numbers|ods)$/i.test(file.name)) {
      setError('This kind of file can\'t be read directly. Copy the cells and paste them below, or save the sheet as CSV.')
      return
    }
    read(await file.text())
  }

  if (!table) {
    return (
      <div style={{ maxWidth: 720 }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">Import from a spreadsheet</h1>
            <div className="page-subtitle">Bring in colleges you already track in Excel, Google Sheets or anything similar.</div>
          </div>
        </div>
        {error && <div className="notice notice-danger" role="alert">{error}</div>}
        <section className="card panel">
          <Field label="Paste your rows" hint="Select the cells in your spreadsheet, with the row of headings, then copy and paste them here.">
            <textarea id="paste" className="input textarea" style={{ minHeight: 160 }} placeholder={'University\tProgram\tDeadline'} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <div className="flex gap-2" style={{ marginTop: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" id="read-paste" disabled={!text.trim()} onClick={() => read(text)}>Continue</button>
            <button className="btn btn-ghost" onClick={() => fileRef.current.click()}><Upload size={14} /> Or choose a CSV file</button>
          </div>
          <input ref={fileRef} type="file" accept=".csv,.tsv,.txt,text/csv,.xlsx,.xls" hidden onChange={handleFile} />
        </section>
      </div>
    )
  }

  const dateCells = table.rows.flatMap((row) =>
    row.filter((_, i) => FIELDS.find((f) => f.key === columns[i])?.date))
  const detected = detectDayFirst(dateCells)
  const ambiguous = detected === null && dateCells.some((c) => /^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/.test(c))
  const order = detected ?? dayFirst ?? false
  const found = rowsToColleges(table.rows, columns, order)
  const fresh = found.filter((c) => !colleges.some((mine) => isSame(mine, c)))
  const hasName = columns.includes('name')
  const waiting = ambiguous && dayFirst === null

  const finish = () => {
    const added = []
    withUndo(`Added ${plural(fresh.length, 'college')}`, () => {
      fresh.forEach((c) => {
        const college = { ...EMPTY_COLLEGE, ...c }
        added.push({ id: addCollege(college), college })
      })
    })
    fillGaps(added, updateCollege)
    navigate('/colleges')
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Check the columns</h1>
          <div className="page-subtitle">
            {plural(fresh.length, 'college')} to add
            {found.length > fresh.length && `, ${found.length - fresh.length} already in your list and skipped`}
            {found.length < table.rows.length && hasName && `, ${plural(table.rows.length - found.length, 'row')} without a name left out`}
          </div>
        </div>
      </div>

      {!hasName && <div className="notice notice-danger" role="alert">Choose which column has the college name.</div>}
      {ambiguous && (
        <div className="notice">
          <span>How should {dateCells.find((c) => /^\d/.test(c))} be read?</span>
          <span className="segmented">
            <button id="day-first" aria-pressed={dayFirst === true} onClick={() => setDayFirst(true)}>Day first</button>
            <button id="month-first" aria-pressed={dayFirst === false} onClick={() => setDayFirst(false)}>Month first</button>
          </span>
        </div>
      )}

      <div className="import-columns">
        {table.headings.map((heading, i) => (
          <div className="card" key={i}>
            <Field label={heading || `Column ${i + 1}`}>
              <Select
                label={heading || `Column ${i + 1}`} value={columns[i]} options={COLUMN_OPTIONS}
                // A field can only come from one column, so picking it here frees it elsewhere
                onChange={(field) => setColumns(columns.map((c, j) => (j === i ? field : c === field ? '' : c)))}
              />
            </Field>
            <small>{table.rows.slice(0, 3).map((r) => r[i]).filter(Boolean).join(' · ') || 'Empty'}</small>
          </div>
        ))}
      </div>

      {fresh.length > 0 && !waiting && (
        <section className="card panel">
          <div className="panel__head"><h2>What will be added</h2></div>
          {fresh.slice(0, 8).map((c, i) => (
            <div className="row-item" key={i}>
              <strong>{c.name}</strong>
              <span className="text-muted">{[c.program, c.status, c.applicationDeadline && `due ${formatDate(c.applicationDeadline)}`].filter(Boolean).join(' · ')}</span>
            </div>
          ))}
          {fresh.length > 8 && <p className="field-hint">and {fresh.length - 8} more</p>}
          <p className="field-hint" style={{ marginTop: 8 }}>Missing locations, websites and logos are looked up for names that match a known college exactly.</p>
        </section>
      )}

      <div className="flex gap-2">
        <button className="btn btn-primary" id="finish-import" disabled={fresh.length === 0 || waiting} onClick={finish}>Add {plural(fresh.length, 'college')}</button>
        <button className="btn btn-ghost" onClick={() => setTable(null)}>Back</button>
        <Link className="btn btn-ghost" to="/colleges">Cancel</Link>
      </div>
    </div>
  )
}
