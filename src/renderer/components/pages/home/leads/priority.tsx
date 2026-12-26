import { cn } from '@utils'
import type { Lead } from './leads-list'

interface Props {
  lead: Lead
  checking: boolean
}

const STYLES = {
  high: 'bg-accent text-accent-foreground',
  medium: 'bg-accent-soft text-foreground',
  low: 'border border-line text-muted'
}

export const PriorityBadge = ({ lead: { score }, checking }: Props) => (
  <span
    title={score && `Score ${score.total} of 100`}
    className={cn(
      'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap capitalize',
      score ? STYLES[score.priority] : 'border border-dashed border-line text-muted'
    )}
  >
    {score?.priority ?? (checking ? 'Checking…' : 'Not checked')}
  </span>
)

interface ReasonsProps extends Props {
  onRecheck: () => void
}

export const Reasons = ({ lead: { business, score }, checking, onRecheck }: ReasonsProps) => (
  <div>
    {score && (
      <ul>
        {score.reasons.map(reason => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    )}
    {business.website && (
      <button onClick={onRecheck} disabled={checking} className='py-1 text-xs text-muted underline'>
        {checking ? 'Checking website…' : score ? 'Check again' : 'Check website'}
      </button>
    )}
  </div>
)
