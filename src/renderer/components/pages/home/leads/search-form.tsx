import { Button } from '@components/button'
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

const fieldClass =
  'flex h-11 items-center gap-2.5 rounded-full bg-surface px-4 focus-within:outline-2 focus-within:outline-accent-bright'
const inputClass = 'min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted'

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
    <div className='space-y-3'>
      <form onSubmit={onSubmit} className='flex flex-wrap gap-2'>
        <label className={cn(fieldClass, 'min-w-60 flex-[3]')}>
          <Icon name='search' className='size-4 text-muted' aria-hidden />
          <span className='sr-only'>Keyword</span>
          <input
            value={query}
            onChange={event => onQueryChange(event.target.value)}
            placeholder='Keyword: panadería, bakery, odontología…'
            required
            minLength={2}
            maxLength={60}
            enterKeyHint='search'
            className={inputClass}
          />
        </label>
        <label className={cn(fieldClass, 'min-w-52 flex-[2]')}>
          <Icon name='map-pin' className='size-4 text-muted' aria-hidden />
          <span className='sr-only'>City</span>
          <input
            value={city}
            onChange={event => onCityChange(event.target.value)}
            required
            maxLength={100}
            className={inputClass}
          />
        </label>
        <Button type='submit' variant='primary' disabled={busy} className='h-11 px-7'>
          Search
        </Button>
      </form>
      <ul className='flex flex-wrap gap-2'>
        {CATEGORIES.map(category => (
          <li key={category.id}>
            <Button
              variant={activeQuery === category.id ? 'primary' : 'secondary'}
              disabled={busy}
              aria-pressed={activeQuery === category.id}
              onClick={() => onSearch(category.id)}
              className='h-8 px-3.5'
            >
              {category.label}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
