import React, { useEffect, useId, useRef, useState } from 'react'
import { Loader2, MapPin } from 'lucide-react'
import { searchUniversities } from '../../utils/universities.js'

/**
 * Name field that suggests universities while you type.
 * Typing a name by hand always works, even when the lookup is offline.
 *
 * Props:
 *  value, onChange(text)   the college name
 *  onPick(suggestion)      a suggestion was chosen
 *  onOpenChange(open)      whether the list is showing (so Escape can close
 *                          the list without closing the form around it)
 */
export default function UniversitySearch({ id, value, onChange, onPick, onOpenChange }) {
  const listId = useId()
  const [query, setQuery] = useState('') // only what was typed, never a picked name
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [active, setActive] = useState(-1)
  const blurTimer = useRef(null)

  const open = query.trim().length >= 2 && status !== 'idle'

  useEffect(() => {
    onOpenChange?.(open)
  }, [open, onOpenChange])

  useEffect(() => {
    if (query.trim().length < 2) return
    const ctrl = new AbortController()
    const timer = setTimeout(async () => {
      setStatus('loading')
      try {
        const found = await searchUniversities(query, ctrl.signal)
        setResults(found)
        setActive(-1)
        setStatus('done')
      } catch {
        if (ctrl.signal.aborted) return
        setResults([])
        setStatus('error')
      }
    }, 250)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [query])

  useEffect(() => () => clearTimeout(blurTimer.current), [])

  const close = () => {
    setQuery('')
    setResults([])
    setStatus('idle')
    setActive(-1)
  }

  const pick = (item) => {
    close()
    onPick(item)
  }

  const handleKey = (e) => {
    if (!open) return
    if (e.key === 'Escape') {
      close()
    } else if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault()
      setActive((i) => (i + 1) % results.length)
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault()
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1))
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      pick(results[active])
    }
  }

  return (
    <div className="uni-search">
      <input
        id={id}
        className="input"
        required
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        placeholder="Start typing, e.g. Carnegie Mellon, MIT, Toronto…"
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setQuery(e.target.value)
          if (e.target.value.trim().length < 2) close()
        }}
        onKeyDown={handleKey}
        onBlur={() => { blurTimer.current = setTimeout(close, 120) }}
      />
      {open && (
        <div className="uni-search__list" id={listId} role="listbox" aria-label="Matching universities">
          {status === 'loading' && results.length === 0 && (
            <div className="uni-search__note"><Loader2 size={13} className="spin" /> Searching…</div>
          )}
          {status === 'done' && results.length === 0 && (
            <div className="uni-search__note">No match found. You can still fill in the details yourself.</div>
          )}
          {status === 'error' && (
            <div className="uni-search__note">College search isn&apos;t available right now. You can still fill in the details yourself.</div>
          )}
          {results.map((r, i) => (
            <div
              key={r.rorId}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`uni-search__item${i === active ? ' active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(r)}
            >
              <span>{r.name}</span>
              {r.place && <span className="uni-search__place"><MapPin size={10} />{r.place}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
