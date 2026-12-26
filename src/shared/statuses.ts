import type { LeadStatus, Tracking } from '@types'

export const STATUSES: { id: LeadStatus; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'verified', label: 'Verified' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'replied', label: 'Replied' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
  { id: 'rejected', label: 'Rejected' }
]

/** A lead nobody has touched. It is not worth a row in the database. */
export const UNTRACKED: Tracking = {
  status: 'new',
  notes: '',
  price: null,
  contactedOn: '',
  followUpOn: ''
}

export const isUntracked = (tracking: Tracking) =>
  (Object.keys(UNTRACKED) as (keyof Tracking)[]).every(key => tracking[key] === UNTRACKED[key])
