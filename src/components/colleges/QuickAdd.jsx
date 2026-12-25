import React, { useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import DateInput from '../shared/DateInput.jsx'
import Field from '../shared/Field.jsx'
import { EMPTY_COLLEGE } from './emptyCollege.js'
import UniversitySearch from './UniversitySearch.jsx'
import { lookupUniversity } from '../../utils/universities.js'

const BLANK = { name: '', program: '', applicationDeadline: '' }

function QuickAddForm({ onDone, onFullForm, onListOpen }) {
  const { addCollege, updateCollege } = useStore()
  const [form, setForm] = useState(BLANK)
  const [details, setDetails] = useState(null)
  const lookup = useRef(null) // the lookup for the picked college, if one is running or done

  const pick = ({ rorId, name }) => {
    setForm((f) => ({ ...f, name }))
    setDetails({ rorId })
    const promise = lookupUniversity(rorId).then((found) => ({ rorId, ...found }), () => null)
    lookup.current = promise
    promise.then((found) => { if (found && lookup.current === promise) setDetails(found) })
  }

  const rename = (name) => {
    // Typing a different name means the picked college no longer applies
    lookup.current = null
    setDetails(null)
    setForm((f) => ({ ...f, name }))
  }

  const fields = { ...EMPTY_COLLEGE, ...details, ...form }

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const id = addCollege(fields)
    // Adding doesn't wait for the lookup: the details follow when they arrive
    if (lookup.current && !details?.website) {
      lookup.current.then((found) => { if (found) updateCollege(id, { ...found, name: form.name }) })
    }
    onDone()
  }

  const fullForm = async () => {
    const found = await lookup.current
    onFullForm({ ...fields, ...found, name: form.name })
  }

  return (
    <form onSubmit={submit}>
      <div className="form-grid">
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label className="label" htmlFor="quick-name">College</label>
          <UniversitySearch id="quick-name" value={form.name} onChange={rename} onPick={pick} onOpenChange={onListOpen} />
        </div>
        <Field label="Program">
          <input id="quick-program" className="input" placeholder="e.g. MS Computer Science" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} />
        </Field>
        <Field label="Application deadline">
          <DateInput id="quick-deadline" label="application deadline" value={form.applicationDeadline} onChange={(value) => setForm({ ...form, applicationDeadline: value })} />
        </Field>
      </div>
      <div className="dialog-footer">
        <button type="button" className="btn btn-ghost" id="quick-full" style={{ marginRight: 'auto' }} onClick={fullForm}>Add more details</button>
        <button className="btn btn-primary" id="quick-submit">Add college</button>
      </div>
    </form>
  )
}

export default function QuickAdd({ open, onOpenChange, onFullForm }) {
  const [listOpen, setListOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content quick-add" onEscapeKeyDown={(e) => { if (listOpen) e.preventDefault() }}>
          <div className="flex items-center justify-between mb-2">
            <Dialog.Title className="dialog-title">Add college</Dialog.Title>
            <Dialog.Close asChild><button className="btn-icon btn-icon-ghost" aria-label="Close"><X size={15} /></button></Dialog.Close>
          </div>
          <Dialog.Description className="dialog-desc">
            Pick a college and its location, website and logo are filled in for you. The rest can wait.
          </Dialog.Description>
          <QuickAddForm onDone={() => onOpenChange(false)} onFullForm={onFullForm} onListOpen={setListOpen} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
