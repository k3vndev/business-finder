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
    <div className='overflow-x-auto rounded-2xl border border-line bg-surface'>
      <table className='w-full text-left text-sm'>
        <thead className='border-b border-line text-muted'>
          <tr>
            {['Priority', 'Business', 'Reason', 'Phone and email', 'Website and social'].map(title => (
              <th key={title} scope='col' className='px-3 py-3 font-medium'>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className='divide-y divide-line align-top'>
          {leads.map(lead => (
            <tr key={lead.business.id}>
              <td className='px-3 py-3'>
                <PriorityBadge lead={lead} checking={isChecking(lead.business)} />
              </td>
              <th scope='row' className='w-1/4 px-3 py-3 font-medium'>
                {lead.business.name}
                <div className='font-normal'>
                  <p className='text-muted capitalize'>{lead.business.category}</p>
                  <Place business={lead.business} />
                </div>
              </th>
              <td className='w-1/4 px-3 py-3'>
                <Reasons
                  lead={lead}
                  checking={isChecking(lead.business)}
                  onRecheck={() => onRecheck(lead.business)}
                />
              </td>
              <td className='px-3 py-3 whitespace-nowrap'>
                <Contact business={lead.business} />
              </td>
              <td className='min-w-44 max-w-52 px-3 py-3'>
                <Web business={lead.business} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
