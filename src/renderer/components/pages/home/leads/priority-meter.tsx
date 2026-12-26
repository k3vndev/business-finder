import type { Priority } from '@types'
import { cn } from '@utils'
import type { PriorityFilter } from './leads-list'
import { PRIORITIES } from './priority'

interface Props {
  counts: Record<Priority, number>
  total: number
  selected: PriorityFilter
  onSelect: (priority: PriorityFilter) => void
}

const TICKS = 20

/** One figure per priority over a row of ticks showing its share. Choosing one filters the table. */
export const PriorityMeter = ({ counts, total, selected, onSelect }: Props) => (
  <section className='grid grid-cols-3'>
    <h3 className='sr-only'>Leads by priority</h3>
    {PRIORITIES.map(({ id, label, fill }) => {
      // A count above zero always shows at least one tick
      const filled = counts[id] && Math.max(1, Math.round((counts[id] / total) * TICKS))
      return (
        <button
          key={id}
          type='button'
          aria-pressed={selected === id}
          title={`${label} priority: ${counts[id]} of ${total}`}
          onClick={() => onSelect(selected === id ? 'all' : id)}
          className={cn(
            'border-l border-line px-4 py-2 text-left transition-colors duration-150 motion-reduce:transition-none',
            selected === id ? 'bg-surface' : 'hover:bg-surface/60'
          )}
        >
          <span className='block text-2xl font-semibold tabular-nums'>{counts[id]}</span>
          <span className='block text-xs text-muted'>{label} priority</span>
          <span className='mt-3 flex h-8 gap-[3px]' aria-hidden>
            {Array.from({ length: TICKS }, (_, tick) => (
              <span
                key={tick}
                className={cn('max-w-1.5 flex-1 rounded-full', tick < filled ? fill : 'bg-accent-faint/50')}
              />
            ))}
          </span>
        </button>
      )
    })}
  </section>
)
