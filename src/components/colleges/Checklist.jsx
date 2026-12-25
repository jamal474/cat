import React, { useState } from 'react'
import { Plus, X } from 'lucide-react'
import RollingNumber from '../shared/RollingNumber.jsx'
import { getChecklist } from '../../utils/checklist.js'

export function ProgressBar({ done, total }) {
  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label="To-do progress">
      <div className="progress-bar__fill" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
    </div>
  )
}

export default function Checklist({ college, onUpdate }) {
  const [label, setLabel] = useState('')
  const items = getChecklist(college)
  const done = items.filter((i) => i.done).length

  const add = (e) => {
    e.preventDefault()
    if (!label.trim()) return
    onUpdate({ todos: [...(college.todos ?? []), { id: crypto.randomUUID(), label: label.trim(), done: false }] })
    setLabel('')
  }

  return (
    <section className="card panel" id="checklist">
      <div className="panel__head">
        <h2>To do</h2>
        <span className="text-muted"><RollingNumber id={`steps-${college.id}`} value={done} /> of {items.length} done</span>
      </div>
      <ProgressBar done={done} total={items.length} />
      <ul className="checklist">
        {items.map((item) => (
          <li key={item.key}>
            <label className={item.done ? 'done' : undefined}>
              <input
                type="checkbox"
                checked={item.done}
                disabled={!item.patch}
                onChange={(e) => onUpdate(item.patch(e.target.checked))}
              />
              <span className="strike">{item.label}</span>
              {item.detail && <small>{item.detail}</small>}
            </label>
            {item.custom && (
              <button
                type="button"
                className="btn-icon btn-icon-ghost"
                aria-label={`Remove ${item.label}`}
                onClick={() => onUpdate({ todos: college.todos.filter((t) => t.id !== item.key) })}
              >
                <X size={12} />
              </button>
            )}
          </li>
        ))}
      </ul>
      <form className="inline-form" onSubmit={add}>
        <input className="input" aria-label="New task" placeholder="Add your own, e.g. Email Prof. Lee" value={label} onChange={(e) => setLabel(e.target.value)} />
        <button className="btn btn-ghost" disabled={!label.trim()}><Plus size={13} /> Add</button>
      </form>
    </section>
  )
}
