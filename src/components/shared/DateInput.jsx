import React, { useRef, useState } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { addDays, addMonths, firstWeekday, monthWeeks, today, weekday } from '../../utils/month.js'

const FIRST_DAY = firstWeekday(navigator.language)
const text = (iso, options) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...options })

function Calendar({ value, onPick }) {
  const now = today()
  const [day, setDay] = useState(value || now) // the one the keyboard is on
  const grid = useRef(null)
  const weeks = monthWeeks(day, FIRST_DAY)

  const go = (next, focus) => {
    setDay(next)
    if (focus) requestAnimationFrame(() => grid.current?.querySelector('[tabindex="0"]')?.focus())
  }

  const handleKey = (e) => {
    const start = (weekday(day) - FIRST_DAY + 7) % 7
    const next = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      Home: () => addDays(day, -start),
      End: () => addDays(day, 6 - start),
      PageUp: () => addMonths(day, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(day, e.shiftKey ? 12 : 1),
    }[e.key]
    if (!next) return
    e.preventDefault()
    go(next(), true)
  }

  return (
    <>
      <div className="calendar__head">
        <button type="button" className="btn-icon btn-icon-ghost" aria-label="Previous month" onClick={() => go(addMonths(day, -1))}><ChevronLeft size={15} /></button>
        <strong aria-live="polite">{text(day, { month: 'long', year: 'numeric' })}</strong>
        <button type="button" className="btn-icon btn-icon-ghost" aria-label="Next month" onClick={() => go(addMonths(day, 1))}><ChevronRight size={15} /></button>
      </div>
      <table className="calendar__grid" role="grid" aria-label={text(day, { month: 'long', year: 'numeric' })} ref={grid} onKeyDown={handleKey}>
        <thead>
          <tr>{weeks[0].map((d) => <th key={d} scope="col" abbr={text(d, { weekday: 'long' })}>{text(d, { weekday: 'short' }).slice(0, 2)}</th>)}</tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((d) => (
                <td key={d} role="gridcell" aria-selected={d === value}>
                  <button
                    type="button" tabIndex={d === day ? 0 : -1} data-date={d} aria-label={text(d, { dateStyle: 'full' })} aria-current={d === now ? 'date' : undefined}
                    className={d.slice(0, 7) === day.slice(0, 7) ? undefined : 'other'} onClick={() => onPick(d)}
                  >
                    {Number(d.slice(8))}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="calendar__foot">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onPick(now)}>Today</button>
        {value && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onPick('')}>Clear</button>}
      </div>
    </>
  )
}

/**
 * A date field. You type in it as in any date field, and its button opens a
 * calendar in the app's own style. Phones keep their own date picker, which is
 * made for touch, and so does Firefox, where the built-in one can't be hidden.
 */
export default function DateInput({ id, value, onChange, label = 'date' }) {
  const [open, setOpen] = useState(false)
  const [ours] = useState(() => !window.matchMedia('(pointer: coarse)').matches && !CSS.supports('-moz-appearance', 'none'))
  const field = <input id={id} type="date" className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  if (!ours) return field

  const pick = (date) => {
    onChange(date)
    setOpen(false)
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen} modal>
      <Popover.Anchor asChild>
        <span className="date-input">
          {React.cloneElement(field, {
            // The keys that would open the browser's calendar open this one
            onKeyDown: (e) => {
              if (e.key !== ' ' && e.key !== 'F4' && !(e.altKey && e.key === 'ArrowDown')) return
              e.preventDefault()
              setOpen(true)
            },
          })}
          <Popover.Trigger asChild>
            <button type="button" aria-label={`Open the calendar for ${label}`}><CalendarDays size={14} /></button>
          </Popover.Trigger>
        </span>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          className="menu calendar" align="start" sideOffset={4} collisionPadding={8} aria-label={`Choose ${label}`}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            e.currentTarget.querySelector('td [tabindex="0"]')?.focus()
          }}
        >
          <Calendar value={value} onPick={pick} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
