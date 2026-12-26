import { isUntracked, UNTRACKED } from '@shared/statuses'
import type { Business, LeadRecord, Tracking } from '@types'
import { useEffect, useState } from 'react'

/** Tracked leads, shared by every page so a change shows everywhere at once */
export const useTracking = () => {
  const [records, setRecords] = useState<Record<string, LeadRecord>>({})
  const [error, setError] = useState('')

  useEffect(() => {
    window.api.listLeads().then(result => {
      if (!result.ok) return setError(result.error)
      setRecords(Object.fromEntries(result.data.records.map(record => [record.business.id, record])))
    })
  }, [])

  /** False when it was not saved */
  const save = async (business: Business, changes: Partial<Tracking>) => {
    const { status, notes, price, contactedOn, followUpOn } = records[business.id] ?? UNTRACKED
    const tracking = { status, notes, price, contactedOn, followUpOn, ...changes }
    // The day of contact is filled in for you; it can still be changed
    if (changes.status === 'contacted' && !tracking.contactedOn) {
      tracking.contactedOn = new Date().toLocaleDateString('en-CA')
    }

    setError('')
    const result = await window.api
      .saveLead({ business, tracking })
      .catch(() => ({ ok: false, error: 'The lead could not be saved.' }) as const)
    if (!result.ok) {
      setError(result.error)
      return false
    }

    setRecords(current => {
      const next = { ...current }
      if (result.data && !isUntracked(result.data)) next[business.id] = result.data
      else delete next[business.id]
      return next
    })
    return true
  }

  return { records, error, save }
}

export type TrackingStore = ReturnType<typeof useTracking>
