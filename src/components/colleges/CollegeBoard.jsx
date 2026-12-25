import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import CollegeLogo from './CollegeLogo.jsx'
import { ProgressBar } from './Checklist.jsx'
import { STATUSES } from './statuses.js'
import Select from '../shared/Select.jsx'
import { progress } from '../../utils/checklist.js'
import { formatDate } from '../../utils/dates.js'

const STATUS_OPTIONS = STATUSES.map((s) => ({ ...s, color: `var(--s-${s.value})` }))

/**
 * One column per status. Cards can be dragged with a mouse. Touch screens and
 * keyboards can't drag, so every card also has a "Move to" menu.
 */
export default function CollegeBoard({ colleges, onMove }) {
  const [over, setOver] = useState(null)
  const [dragging, setDragging] = useState(null)

  const drop = (status) => (e) => {
    e.preventDefault()
    setOver(null)
    const college = colleges.find((c) => c.id === dragging)
    if (college && college.status !== status) onMove(college.id, status)
  }

  return (
    <div className="board" tabIndex={0} role="region" aria-label="Colleges by status">
      {STATUSES.map(({ value, label }) => {
        const items = colleges.filter((c) => (c.status ?? 'wishlist') === value)
        return (
          <section
            key={value}
            className={`board__column${over === value ? ' over' : ''}`}
            aria-label={label}
            onDragOver={(e) => { e.preventDefault(); setOver(value) }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null) }}
            onDrop={drop(value)}
          >
            <h2><span className="legend-dot" style={{ background: `var(--s-${value})` }} /> {label} <span className="text-muted">{items.length}</span></h2>
            {items.map((c) => {
              const { done, total } = progress(c)
              return (
                <article
                  key={c.id}
                  className={`board__card${dragging === c.id ? ' dragging' : ''}`}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData('text/plain', c.name) // Firefox needs some data to drag
                    setDragging(c.id)
                  }}
                  onDragEnd={() => { setDragging(null); setOver(null) }}
                >
                  <Link to={`/colleges/${c.id}`} draggable={false}>
                    <CollegeLogo college={c} size={22} /><span>{c.name}</span>
                  </Link>
                  {c.program && <small>{c.program}</small>}
                  {c.applicationDeadline && <small>Due {formatDate(c.applicationDeadline)}</small>}
                  <ProgressBar done={done} total={total} />
                  <Select className="select--small" label={`Move ${c.name} to`} value={value} onChange={(next) => onMove(c.id, next)} options={STATUS_OPTIONS} />
                </article>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
