import React from 'react'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { useWhileOpen } from './useWhileOpen.js'

/**
 * ConfirmDialog — wraps Radix AlertDialog for destructive confirmation prompts.
 *
 * Props:
 *  open, onOpenChange — control open state
 *  title — dialog title
 *  description — body text
 *  confirmLabel — text for confirm button (default "Confirm")
 *  onConfirm — callback when confirmed
 */
export default function ConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  ...rest
}) {
  const { title = 'Are you sure?', description, confirmLabel = 'Confirm' } = useWhileOpen(open, rest)
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="dialog-overlay" />
        <AlertDialog.Content className="dialog-content confirm-content">
          <AlertDialog.Title className="dialog-title">
            {title}
          </AlertDialog.Title>
          {description && (
            <AlertDialog.Description
              className="dialog-desc"
              style={{ marginTop: 8 }}
            >
              {description}
            </AlertDialog.Description>
          )}
          <div className="dialog-footer">
            <AlertDialog.Cancel asChild>
              <button className="btn btn-ghost">Cancel</button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                className="btn btn-danger"
                onClick={onConfirm}
              >
                {confirmLabel}
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
