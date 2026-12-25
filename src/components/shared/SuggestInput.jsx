import React, { useId, useState } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { filterOptions } from '../../utils/listbox.js'

/** A text box that offers earlier answers while you type. Anything can still be typed. */
export default function SuggestInput({ value, onChange, suggestions, ...props }) {
  const listId = useId()
  const [wanted, setWanted] = useState(false)
  const [active, setActive] = useState(-1)
  const shown = filterOptions(suggestions.map((s) => ({ value: s, label: s })), value).filter((o) => o.value !== value).slice(0, 6)
  const open = wanted && shown.length > 0

  const close = () => { setWanted(false); setActive(-1) }
  const pick = (text) => { onChange(text); close() }

  const handleKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!shown.length) return
      e.preventDefault()
      setWanted(true)
      setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % shown.length : i <= 0 ? shown.length - 1 : i - 1))
    } else if (e.key === 'Enter' && open && active >= 0) {
      e.preventDefault()
      pick(shown[active].value)
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={(next) => { if (!next) close() }}>
      <Popover.Anchor asChild>
        <input
          {...props} className="input" autoComplete="off" value={value}
          role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          onChange={(e) => { onChange(e.target.value); setWanted(true); setActive(-1) }}
          onFocus={() => setWanted(true)} onBlur={close} onKeyDown={handleKey}
        />
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          className="menu" align="start" sideOffset={4} collisionPadding={8} aria-label="Suggestions"
          onOpenAutoFocus={(e) => e.preventDefault()} onCloseAutoFocus={(e) => e.preventDefault()}
          // Using the text box itself doesn't count as leaving the list
          onInteractOutside={(e) => e.preventDefault()}
        >
          <div className="menu__list" id={listId} role="listbox" aria-label="Suggestions">
            {shown.map((o, i) => (
              <div
                key={o.value} id={`${listId}-${i}`} role="option" aria-selected={i === active} className={`menu__item${i === active ? ' active' : ''}`}
                onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o.value)}
              >
                <span className="menu__label">{o.label}</span>
              </div>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
