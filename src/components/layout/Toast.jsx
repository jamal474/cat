import React, { useEffect, useRef, useState } from 'react'
import { Check, RefreshCw, Trash2, X } from 'lucide-react'
import CatCheer from '../shared/CatCheer.jsx'
import { dismissToast, useToast } from '../../utils/toast.js'

const LEAVE = 160 // the same as toast-out in index.css
const ICONS = {
  cat: <CatCheer />,
  done: <Check size={16} color="var(--accent)" />,
  delete: <Trash2 size={16} color="var(--text-secondary)" />,
  refresh: <RefreshCw size={16} color="var(--warning)" />,
}

function ToastCard({ toast, leaving }) {
  const { id, text, icon, action, seconds } = toast
  const [held, setHeld] = useState(false) // no hurry while the mouse or keyboard is on it
  const left = useRef(seconds * 1000)

  useEffect(() => {
    if (!seconds || held) return
    const from = Date.now()
    const timer = setTimeout(() => dismissToast(id), left.current)
    return () => {
      clearTimeout(timer)
      left.current = Math.max(left.current - (Date.now() - from), 1000)
    }
  }, [id, seconds, held])

  return (
    <div
      className={`toast${leaving ? ' leaving' : ''}`}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
    >
      <span className="toast__icon">{ICONS[icon]}</span>
      <span className="toast__text">{text}</span>
      {action && (
        // Runs straight from the click: Google's sign-in window is blocked otherwise
        <button className="btn btn-primary btn-sm" id="toast-action" onClick={() => { dismissToast(id); action.run() }}>{action.label}</button>
      )}
      <button className="btn-icon btn-icon-ghost" aria-label="Dismiss" onClick={() => dismissToast(id)}><X size={13} /></button>
      {seconds && <span className="toast__time" style={{ animationDuration: `${seconds}s`, animationPlayState: held ? 'paused' : 'running' }} />}
    </div>
  )
}

export default function Toast() {
  const toast = useToast()
  const [last, setLast] = useState(null) // kept a moment longer, to fade out

  useEffect(() => {
    if (toast) {
      setLast(toast)
      return
    }
    const timer = setTimeout(() => setLast(null), LEAVE)
    return () => clearTimeout(timer)
  }, [toast])

  const shown = toast ?? last
  return (
    <div className="toast-area" role="status">
      {shown && <ToastCard key={shown.id} toast={shown} leaving={!toast} />}
    </div>
  )
}
