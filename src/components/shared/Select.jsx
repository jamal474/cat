import React, { useId, useRef, useState } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { Check, ChevronDown, Search } from 'lucide-react'
import { filterOptions, findByTyping } from '../../utils/listbox.js'

const SEARCH_FROM = 12 // shorter lists fit on the screen

/**
 * A dropdown in the app's own style, for picking one option.
 *
 * Props:
 *  value, onChange(value)
 *  options       [{ value, label, hint?, color? }]
 *  placeholder   shown when no option has this value
 *  label         its name for screen readers, where no visible label is around it
 *
 * Long lists get a search box. Works with the arrow keys, Home, End, Enter,
 * Escape, and by typing the first letters.
 */
export default function Select({ id, value, onChange, options, placeholder = 'Choose…', label, className = '' }) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef(null)
  const searchRef = useRef(null)
  const typed = useRef({ text: '', at: 0 })

  const searchable = options.length > SEARCH_FROM
  const selected = options.find((o) => o.value === value)
  const shown = searchable ? filterOptions(options, query) : options

  const show = (i) => listRef.current?.children[i]?.scrollIntoView({ block: 'nearest' })
  const moveTo = (i) => {
    const next = Math.min(Math.max(i, 0), shown.length - 1)
    setActive(next)
    show(next)
  }

  const toggle = (next) => {
    if (next) {
      setQuery('')
      setActive(Math.max(options.indexOf(selected), 0))
    }
    setOpen(next)
  }

  const pick = (option) => {
    setOpen(false)
    if (option && option.value !== value) onChange(option.value)
  }

  const handleKey = (e) => {
    const to = { ArrowDown: active + 1, ArrowUp: active - 1, PageDown: active + 8, PageUp: active - 8 }[e.key]
    if (to !== undefined) {
      e.preventDefault()
      moveTo(to)
    } else if (e.key === 'Enter' || (e.key === ' ' && !searchable)) {
      e.preventDefault()
      pick(shown[active])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      setOpen(false)
    } else if (!searchable && (e.key === 'Home' || e.key === 'End')) {
      e.preventDefault()
      moveTo(e.key === 'Home' ? 0 : shown.length - 1)
    } else if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now()
      typed.current = { text: now - typed.current.at < 700 ? typed.current.text + e.key : e.key, at: now }
      moveTo(findByTyping(shown, typed.current.text, active))
    }
  }

  const listProps = {
    'aria-activedescendant': shown[active] ? `${listId}-${active}` : undefined,
    onKeyDown: handleKey,
  }

  return (
    <Popover.Root open={open} onOpenChange={toggle} modal>
      <Popover.Trigger asChild>
        <button
          type="button" id={id} className={`input select ${className}`} data-value={value}
          role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-label={label && `${label}: ${selected?.label ?? placeholder}`}
          onKeyDown={(e) => {
            if (open || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
            e.preventDefault()
            toggle(true)
          }}
        >
          {selected?.color && <span className="legend-dot" style={{ background: selected.color }} />}
          <span className="select__value">{selected?.label ?? placeholder}{selected?.hint && <small> {selected.hint}</small>}</span>
          <ChevronDown size={14} className="select__arrow" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="menu" align="start" sideOffset={4} collisionPadding={8} aria-label={label ?? 'Options'}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            // On a phone, the keyboard would cover the list, so it waits for a tap on the search box
            const typeFirst = searchable && !window.matchMedia('(pointer: coarse)').matches
            ;(typeFirst ? searchRef : listRef).current?.focus()
            requestAnimationFrame(() => show(active)) // once the menu has its final height
          }}
        >
          {searchable && (
            <div className="menu__search">
              <Search size={13} />
              <input
                ref={searchRef} role="combobox" aria-expanded aria-controls={listId} aria-autocomplete="list" aria-label="Search"
                placeholder="Search…" autoComplete="off" value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); listRef.current?.scrollTo(0, 0) }}
                {...listProps}
              />
            </div>
          )}
          <div className="menu__list" id={listId} ref={listRef} role="listbox" aria-label={label ?? 'Options'} tabIndex={-1} {...listProps}>
            {shown.map((o, i) => (
              <div
                key={o.value} id={`${listId}-${i}`} role="option" aria-selected={o.value === value} data-value={o.value}
                className={`menu__item${i === active ? ' active' : ''}`}
                onMouseMove={() => { if (i !== active) setActive(i) }}
                onClick={() => pick(o)}
              >
                {o.color && <span className="legend-dot" style={{ background: o.color }} />}
                <span className="menu__label">{o.label}{o.hint && <small> {o.hint}</small>}</span>
                {o.value === value && <Check size={13} className="menu__check" />}
              </div>
            ))}
          </div>
          {shown.length === 0 && <div className="menu__note">Nothing matches “{query}”</div>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
