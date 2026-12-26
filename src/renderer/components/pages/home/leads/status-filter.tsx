import { STATUSES } from '@shared/statuses'
import type { LeadStatus } from '@types'

export type StatusFilter = LeadStatus | 'all'

interface Props {
  value: StatusFilter
  onChange: (value: StatusFilter) => void
}

export const StatusSelect = ({ value, onChange }: Props) => (
  <select
    aria-label='Status filter'
    value={value}
    onChange={event => onChange(event.target.value as StatusFilter)}
    className='h-10 rounded-full bg-surface px-4 text-sm'
  >
    <option value='all'>Any status</option>
    {STATUSES.map(({ id, label }) => (
      <option key={id} value={id}>
        {label}
      </option>
    ))}
  </select>
)
