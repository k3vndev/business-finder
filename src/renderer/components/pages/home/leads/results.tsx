import type { Business } from '@types'
import { Contact, Place, Web } from './contact'
import type { Lead } from './leads-list'
import { PriorityBadge, Reasons } from './priority'

interface Props {
  leads: Lead[]
  pending: string[]
  onRecheck: (business: Business) => void
}

export const Results = ({ leads, pending, onRecheck }: Props) => {
  const isChecking = ({ website }: Business) => Boolean(website && pending.includes(website))

  return (
    <div className='overflow-x-auto'>
      <table className='w-full min-w-[44rem] text-left text-sm'>
        <thead className='border-b border-line text-xs text-muted'>
          <tr>
            {['Priority', 'Business', 'Reason', 'Contact and website'].map(title => (
              <th key={title} scope='col' className='px-3 py-3 font-normal'>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className='divide-y divide-line align-top'>
          {leads.map(lead => (
            <tr key={lead.business.id} className='hover:bg-surface/40'>
              <td className='px-3 py-4'>
                <PriorityBadge lead={lead} checking={isChecking(lead.business)} />
              </td>
              <th scope='row' className='w-[28%] px-3 py-4 font-medium'>
                {lead.business.name}
                <div className='font-normal'>
                  <p className='text-muted capitalize'>{lead.business.category}</p>
                  <Place business={lead.business} />
                </div>
              </th>
              <td className='w-[30%] px-3 py-4'>
                <Reasons
                  lead={lead}
                  checking={isChecking(lead.business)}
                  onRecheck={() => onRecheck(lead.business)}
                />
              </td>
              <td className='w-[30%] max-w-64 px-3 py-4'>
                <Contact business={lead.business} />
                <Web business={lead.business} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
