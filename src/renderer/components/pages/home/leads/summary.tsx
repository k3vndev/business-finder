import { BarList } from './bar-list'
import type { Lead, PriorityFilter, Tab } from './leads-list'
import { PRIORITIES } from './priority'
import { PriorityMeter } from './priority-meter'
import { countContacts, countPriorities, countProblems } from './summary-data'

interface Props {
  leads: Lead[]
  tab: Tab
  priority: PriorityFilter
  onPriority: (priority: PriorityFilter) => void
}

/** Counts for the whole tab, before the table's filters */
export const Summary = ({ leads, tab, priority, onPriority }: Props) => {
  const problems = countProblems(leads)
  const counts = countPriorities(leads)
  const unchecked = leads.filter(lead => !lead.score).length
  // With every lead in the same priority there is nothing to compare or to filter
  const present = PRIORITIES.filter(({ id }) => counts[id] > 0)
  const shared = present.length === 1 && unchecked === 0 ? present[0] : undefined

  return (
    <div className='space-y-6 border-y border-line py-5'>
      <div className='flex flex-wrap items-center gap-x-8 gap-y-4'>
        <div className='min-w-40'>
          <p className='text-xs text-muted'>{tab === 'redesign' ? 'With a website' : 'Without a website'}</p>
          <p className='text-[2rem] leading-tight font-semibold tabular-nums'>{leads.length}</p>
          <p className='text-xs text-muted'>
            {unchecked > 0
              ? `${unchecked} not checked yet`
              : shared
                ? `All ${shared.label.toLowerCase()} priority`
                : 'All ranked'}
          </p>
        </div>
        <div className={shared && priority === 'all' ? 'hidden' : 'min-w-96 flex-1'}>
          <PriorityMeter counts={counts} total={leads.length} selected={priority} onSelect={onPriority} />
        </div>
      </div>
      <div className='grid gap-x-12 gap-y-6 md:grid-cols-2'>
        <BarList title='How to reach them' items={countContacts(leads)} total={leads.length} />
        {tab === 'redesign' && problems.length > 0 && (
          <BarList title='What is wrong with their sites' items={problems} total={leads.length} />
        )}
      </div>
    </div>
  )
}
