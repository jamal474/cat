import React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useWhileOpen } from './useWhileOpen.js'

export default function Modal({ open, onOpenChange, wide, ...rest }) {
  const { title, description, children } = useWhileOpen(open, rest)
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className={`dialog-content${wide ? ' wide' : ''}`} {...(description ? {} : { 'aria-describedby': undefined })}>
          <div className="flex items-center justify-between mb-2">
            <Dialog.Title className="dialog-title">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button className="btn-icon btn-icon-ghost" aria-label="Close"><X size={15} /></button>
            </Dialog.Close>
          </div>
          {description && <Dialog.Description className="dialog-desc">{description}</Dialog.Description>}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
