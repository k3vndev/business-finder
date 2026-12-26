import { Button } from '@components/button'
import { Icon } from '@components/icons'
import type { TrackingStore } from '@hooks'
import { useEffect, useState } from 'react'
import { exportCsv } from '../home/leads/export-csv'
import { toLeads } from '../home/leads/leads-list'
import { Results } from '../home/leads/results'
import { type StatusFilter, StatusSelect } from '../home/leads/status-filter'
import { useAudits } from '../home/leads/use-audits'

interface Props {
  tracking: TrackingStore
}

/** Every tracked lead, whatever search it came from */
export const SavedSection = ({ tracking }: Props) => {
  const [loaded, setLoaded] = useState<Parameters<typeof useAudits>[0]>()
  const [status, setStatus] = useState<StatusFilter>('all')
  const { audits, pending, recheck } = useAudits(loaded)

  useEffect(() => {
    window.api.listLeads().then(result => {
      if (!result.ok) return
      const { records, audits } = result.data
      setLoaded({ businesses: records.map(({ business }) => business), audits })
    })
  }, [])

  const records = Object.values(tracking.records)
  const matching = records.filter(record =>
    status === 'all' ? record.status !== 'rejected' : record.status === status
  )
  // The nearest follow-up first; leads without one go last
  const order = new Map(
    [...matching]
      .sort((a, b) => (a.followUpOn || '9999').localeCompare(b.followUpOn || '9999'))
      .map((record, index) => [record.business.id, index])
  )
  const leads = toLeads(
    matching.map(({ business }) => business),
    audits
  ).sort((a, b) => order.get(a.business.id)! - order.get(b.business.id)!)

  return (
    <main className='mx-auto w-full max-w-6xl flex-1 space-y-6 px-6 pt-2 pb-8'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h1 className='text-3xl'>
          Saved <span className='text-muted'>leads</span>
        </h1>
        <div className='flex gap-2'>
          <StatusSelect value={status} onChange={setStatus} />
          <Button
            onClick={() => exportCsv(leads, 'saved leads', tracking.records)}
            disabled={leads.length === 0}
          >
            <Icon name='download' className='size-4' aria-hidden />
            Export CSV
          </Button>
        </div>
      </div>

      <p role='alert' className='text-sm text-danger empty:hidden'>
        {tracking.error}
      </p>

      {leads.length > 0 ? (
        <Results leads={leads} pending={pending} tracking={tracking} onRecheck={recheck} />
      ) : (
        <p className='py-16 text-center text-muted'>
          {records.length === 0
            ? 'Give a lead a status or a note and it is kept here.'
            : 'No saved leads with this status.'}
        </p>
      )}
    </main>
  )
}
