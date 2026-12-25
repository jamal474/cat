import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'

const SHOW_FOR = 10000

export default function UndoToast() {
  const { undo, undoLast, dismissUndo } = useStore()

  useEffect(() => {
    if (!undo) return
    const timer = setTimeout(dismissUndo, SHOW_FOR)
    return () => clearTimeout(timer)
  }, [undo, dismissUndo])

  return (
    <div className="toast-area" role="status">
      {undo && (
        <div className="toast">
          <span>{undo.label}</span>
          <button className="btn btn-primary btn-sm" id="undo" onClick={undoLast}>Undo</button>
          <button className="btn-icon btn-icon-ghost" aria-label="Dismiss" onClick={dismissUndo}><X size={13} /></button>
        </div>
      )}
    </div>
  )
}
