import type { TrackingStore } from '@hooks'
import { STATUSES, UNTRACKED } from '@shared/statuses'
import type { Business, LeadStatus } from '@types'
import { Fragment, useState } from 'react'
import { Contact, Place, Web } from './contact'
import { LeadEditor } from './lead-editor'
import type { Lead } from './leads-list'
import { PriorityBadge, Reasons } from './priority'

interface Props {
  leads: Lead[]
  pending: string[]
  tracking: TrackingStore
  onRecheck: (business: Business) => void
}

const COLUMNS = ['Priority and status', 'Business', 'Reason', 'Contact and website']

export const Results = ({ leads, pending, tracking, onRecheck }: Props) => {
  const [editing, setEditing] = useState<string>()
  const isChecking = ({ website }: Business) => Boolean(website && pending.includes(website))

  return (
    <div className='overflow-x-auto'>
      <table className='w-full min-w-[44rem] text-left text-sm'>
        <thead className='border-b border-line text-xs text-muted'>
          <tr>
            {COLUMNS.map(title => (
              <th key={title} scope='col' className='px-3 py-3 font-normal'>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className='divide-y divide-line align-top'>
          {leads.map(lead => {
            const { business } = lead
            const record = tracking.records[business.id]
            const current = record ?? UNTRACKED
            const open = editing === business.id
            const hasDetails = Boolean(record?.notes || record?.price != null || record?.followUpOn)

            return (
              <Fragment key={business.id}>
                <tr className='hover:bg-surface/40'>
                  <td className='w-36 min-w-36 px-3 py-4'>
                    <PriorityBadge lead={lead} checking={isChecking(business)} />
                    <select
                      aria-label={`Status of ${business.name}`}
                      value={current.status}
                      onChange={event =>
                        tracking.save(business, { status: event.target.value as LeadStatus })
                      }
                      className='mt-2 block h-8 w-full rounded-full bg-surface px-2.5 text-xs'
                    >
                      {STATUSES.map(({ id, label }) => (
                        <option key={id} value={id}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <button
                      type='button'
                      aria-expanded={open}
                      onClick={() => setEditing(open ? undefined : business.id)}
                      className='mt-1 px-1 py-1 text-xs text-muted hover:text-foreground hover:underline'
                    >
                      {hasDetails ? 'Edit details' : 'Add details'}
                    </button>
                    {record?.followUpOn && (
                      <p className='whitespace-nowrap px-1 text-xs text-info'>
                        Follow up {record.followUpOn}
                      </p>
                    )}
                  </td>
                  <th scope='row' className='w-[28%] px-3 py-4 font-medium'>
                    {business.name}
                    <div className='font-normal'>
                      <p className='text-muted capitalize'>{business.category}</p>
                      <Place business={business} />
                    </div>
                  </th>
                  <td className='w-[30%] px-3 py-4'>
                    <Reasons
                      lead={lead}
                      checking={isChecking(business)}
                      onRecheck={() => onRecheck(business)}
                    />
                    {record?.notes && (
                      <p className='mt-1 line-clamp-2 text-xs text-muted'>Note: {record.notes}</p>
                    )}
                  </td>
                  <td className='w-[30%] max-w-64 px-3 py-4'>
                    <Contact business={business} />
                    <Web business={business} />
                  </td>
                </tr>
                {open && (
                  <tr>
                    <td colSpan={COLUMNS.length} className='px-3 pt-1 pb-5'>
                      <LeadEditor
                        name={business.name}
                        tracking={current}
                        onSave={changes => tracking.save(business, changes)}
                        onClose={() => setEditing(undefined)}
                      />
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
