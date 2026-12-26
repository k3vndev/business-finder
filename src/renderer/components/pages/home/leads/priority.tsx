import type { Priority } from '@types'
import { cn } from '@utils'
import type { Lead } from './leads-list'

interface Props {
  lead: Lead
  checking: boolean
}

/** `fill` is the solid color of dots and ticks, `tint` the chip behind the word */
export const PRIORITIES: { id: Priority; label: string; fill: string; tint: string }[] = [
  { id: 'high', label: 'High', fill: 'bg-accent-bright', tint: 'bg-accent-bright/20' },
  { id: 'medium', label: 'Medium', fill: 'bg-medium', tint: 'bg-medium/15' },
  { id: 'low', label: 'Low', fill: 'bg-low', tint: 'bg-low/15' }
]

export const PriorityBadge = ({ lead: { score }, checking }: Props) => {
  const priority = PRIORITIES.find(({ id }) => id === score?.priority)

  return (
    <span
      title={score && `Score ${score.total} of 100`}
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-surface px-2.5 py-1 text-xs whitespace-nowrap',
        priority ? priority.tint : 'text-muted'
      )}
    >
      {priority && <span className={cn('size-2 rounded-full', priority.fill)} aria-hidden />}
      {priority?.label ?? (checking ? 'Checking…' : 'Not checked')}
    </span>
  )
}

/** Context rather than something wrong with the website */
const NOTES = ['Speed not measured', 'No contact listed', 'Social page only']

interface ReasonsProps extends Props {
  onRecheck: () => void
}

export const Reasons = ({ lead: { business, score }, checking, onRecheck }: ReasonsProps) => (
  <div>
    {score && (
      <ul>
        {score.reasons.map(reason => (
          <li key={reason} className={cn(NOTES.includes(reason) && 'text-muted')}>
            {reason}
          </li>
        ))}
      </ul>
    )}
    {business.website && (
      <button
        type='button'
        onClick={onRecheck}
        disabled={checking}
        className='py-1 text-xs text-muted hover:text-foreground hover:underline'
      >
        {checking ? 'Checking website…' : score ? 'Check again' : 'Check website'}
      </button>
    )}
  </div>
)
