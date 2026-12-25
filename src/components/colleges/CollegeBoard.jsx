import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CollegeLogo from './CollegeLogo.jsx'
import { ProgressBar } from './Checklist.jsx'
import { STATUSES } from './statuses.js'
import Select from '../shared/Select.jsx'
import { useGlide } from '../shared/motion.js'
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
  const grip = useRef({ x: 0, y: 0 }) // where on the card it was picked up
  const { list, from } = useGlide()

  const drop = (status) => (e) => {
    e.preventDefault()
    setOver(null)
    setDragging(null) // the card moves to another column, so its own dragend may never come
    const college = colleges.find((c) => c.id === dragging)
    if (!college || (college.status ?? 'wishlist') === status) return
    from(college.id, e.clientX - grip.current.x, e.clientY - grip.current.y) // settle from where it was let go
    onMove(college.id, status)
  }

  return (
    <div className="board" ref={list} tabIndex={0} role="region" aria-label="Colleges by status">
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
                  data-glide={c.id}
                  className={`board__card${dragging === c.id ? ' dragging' : ''}`}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData('text/plain', c.name) // Firefox needs some data to drag
                    const card = e.currentTarget.getBoundingClientRect()
                    grip.current = { x: e.clientX - card.left, y: e.clientY - card.top }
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
