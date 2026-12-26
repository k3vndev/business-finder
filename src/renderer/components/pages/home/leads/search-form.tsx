import { Icon } from '@components/icons'
import { CATEGORIES } from '@shared/categories'
import { cn } from '@utils'
import type { FormEvent } from 'react'

interface Props {
  city: string
  query: string
  busy: boolean
  activeQuery?: string
  onCityChange: (city: string) => void
  onQueryChange: (query: string) => void
  onSearch: (query: string) => void
}

const inputClass = 'w-full rounded-xl border border-line bg-background px-3 py-2.5 text-base'

export const SearchForm = ({
  city,
  query,
  busy,
  activeQuery,
  onCityChange,
  onQueryChange,
  onSearch
}: Props) => {
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSearch(query)
  }

  return (
    <div className='rounded-2xl border border-line bg-surface p-4'>
      <form onSubmit={onSubmit} className='grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end'>
        <label className='text-sm text-muted'>
          Keyword
          <input
            value={query}
            onChange={event => onQueryChange(event.target.value)}
            placeholder='panadería, bakery, odontología…'
            required
            minLength={2}
            maxLength={60}
            enterKeyHint='search'
            className={cn(inputClass, 'mt-1 text-foreground')}
          />
        </label>
        <label className='text-sm text-muted'>
          City
          <input
            value={city}
            onChange={event => onCityChange(event.target.value)}
            required
            maxLength={100}
            className={cn(inputClass, 'mt-1 text-foreground')}
          />
        </label>
        <button
          type='submit'
          disabled={busy}
          className='flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-medium text-accent-foreground disabled:opacity-50'
        >
          <Icon name='search' className='size-4' aria-hidden />
          Search
        </button>
      </form>
      <ul className='mt-3 flex flex-wrap gap-2'>
        {CATEGORIES.map(category => (
          <li key={category.id}>
            <button
              type='button'
              disabled={busy}
              aria-pressed={activeQuery === category.id}
              onClick={() => onSearch(category.id)}
              className={cn(
                'rounded-full border border-line px-3 py-1.5 text-sm disabled:opacity-50',
                activeQuery === category.id && 'border-accent bg-accent-soft font-medium'
              )}
            >
              {category.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
