import { Button } from '@components/button'
import type { Tracking } from '@types'
import { type FormEvent, useEffect, useState } from 'react'

interface Props {
  name: string
  tracking: Tracking
  onSave: (changes: Partial<Tracking>) => Promise<boolean>
  onClose: () => void
}

const fieldClass = 'mt-1 h-10 w-full rounded-full bg-surface px-4 text-sm text-foreground'
const labelClass = 'block text-xs text-muted'

export const LeadEditor = ({ name, tracking, onSave, onClose }: Props) => {
  const [notes, setNotes] = useState(tracking.notes)
  const [price, setPrice] = useState(tracking.price === null ? '' : String(tracking.price))
  const [contactedOn, setContactedOn] = useState(tracking.contactedOn)
  const [followUpOn, setFollowUpOn] = useState(tracking.followUpOn)

  // Choosing "Contacted" fills the date while this form is open
  useEffect(() => setContactedOn(tracking.contactedOn), [tracking.contactedOn])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const saved = await onSave({
      notes: notes.trim(),
      price: price === '' ? null : Number(price),
      contactedOn,
      followUpOn
    })
    if (saved) onClose()
  }

  return (
    <form onSubmit={submit} aria-label={`Details of ${name}`} className='grid grid-cols-3 gap-3'>
      <label className={labelClass}>
        Quoted price
        <input
          type='number'
          min={0}
          step='any'
          value={price}
          onChange={event => setPrice(event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className={labelClass}>
        Contacted on
        <input
          type='date'
          value={contactedOn}
          onChange={event => setContactedOn(event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className={labelClass}>
        Follow up on
        <input
          type='date'
          value={followUpOn}
          onChange={event => setFollowUpOn(event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className='col-span-3 block text-xs text-muted'>
        Notes
        <textarea
          value={notes}
          onChange={event => setNotes(event.target.value)}
          maxLength={5000}
          rows={3}
          className='mt-1 w-full rounded-2xl bg-surface px-4 py-3 text-sm text-foreground'
        />
      </label>
      <div className='col-span-3 flex gap-2'>
        <Button type='submit' variant='primary' className='px-6'>
          Save
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}
