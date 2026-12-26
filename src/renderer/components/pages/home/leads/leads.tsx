import { Icon } from '@components/icons'
import { DEFAULT_CITY } from '@shared/categories'
import type { SearchResponse } from '@types'
import { cn } from '@utils'
import { useState } from 'react'
import { exportCsv } from './export-csv'
import { type PriorityFilter, type Tab, tabOf, toLeads } from './leads-list'
import { Results } from './results'
import { SearchForm } from './search-form'
import { useAudits } from './use-audits'

const TABS = [
  { id: 'redesign', label: 'Redesign', hint: 'Businesses with a website of their own.' },
  {
    id: 'new',
    label: 'New website',
    hint: 'No website of its own found. Check before contacting: the map may be incomplete.'
  }
] as const

interface Search {
  city: string
  query: string
}

export const LeadsSection = () => {
  const [city, setCity] = useState(DEFAULT_CITY)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<Search>()
  const [data, setData] = useState<SearchResponse>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState<Tab>('redesign')
  const [onlyPhone, setOnlyPhone] = useState(false)
  const [priority, setPriority] = useState<PriorityFilter>('all')
  const { audits, pending, failed, recheck } = useAudits(data)

  const run = async (next: Search, fresh = false) => {
    setBusy(true)
    setError('')
    setSearch(next)
    // Old results must not sit under a new search; a refresh keeps them while it loads
    if (!fresh) setData(undefined)

    try {
      const result = await window.api.search({ city: next.city, keyword: next.query, fresh })
      if (result.ok) setData(result.data)
      else setError(result.error)
    } catch {
      setError('The search failed. Try again.')
    }
    setBusy(false)
  }

  const leads = toLeads(data?.businesses ?? [], audits)
  const groups = {
    redesign: leads.filter(lead => tabOf(lead) === 'redesign'),
    new: leads.filter(lead => tabOf(lead) === 'new')
  }
  const shown = groups[tab].filter(
    lead => (!onlyPhone || lead.business.phone) && (priority === 'all' || lead.score?.priority === priority)
  )

  return (
    <main className='mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-4'>
      <SearchForm
        city={city}
        query={query}
        busy={busy}
        activeQuery={search?.query}
        onCityChange={setCity}
        onQueryChange={setQuery}
        onSearch={value => run({ city, query: value })}
      />

      <output className='block text-sm text-muted'>
        {busy && 'Searching OpenStreetMap. This can take up to a minute…'}
      </output>

      {error && (
        <div role='alert' className='rounded-2xl border border-danger p-4 text-sm'>
          <p className='text-danger'>{error}</p>
          {search && (
            <button onClick={() => run(search)} disabled={busy} className='mt-2 font-medium underline'>
              Try again
            </button>
          )}
        </div>
      )}

      {!data && !busy && !error && (
        <p className='py-10 text-center text-muted'>Pick a category or type a keyword to find businesses.</p>
      )}

      {data && search && (
        <>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <div className='flex rounded-xl border border-line bg-surface p-1'>
              {TABS.map(({ id, label }) => (
                <button
                  key={id}
                  aria-pressed={tab === id}
                  onClick={() => setTab(id)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-sm',
                    tab === id ? 'bg-accent font-medium text-accent-foreground' : 'text-muted'
                  )}
                >
                  {label} ({groups[id].length})
                </button>
              ))}
            </div>
            <div className='flex flex-wrap items-center gap-3 text-sm'>
              <label className='flex items-center gap-2'>
                Priority
                <select
                  value={priority}
                  onChange={event => setPriority(event.target.value as PriorityFilter)}
                  className='rounded-lg border border-line bg-surface px-2 py-2 text-base'
                >
                  <option value='all'>All</option>
                  <option value='high'>High</option>
                  <option value='medium'>Medium</option>
                  <option value='low'>Low</option>
                </select>
              </label>
              <label className='flex items-center gap-2 py-2'>
                <input
                  type='checkbox'
                  checked={onlyPhone}
                  onChange={event => setOnlyPhone(event.target.checked)}
                  className='size-4 accent-accent'
                />
                Has phone
              </label>
              <button
                onClick={() => exportCsv(shown, `${search.query} ${tab} ${search.city}`)}
                disabled={shown.length === 0}
                className='flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 disabled:opacity-50'
              >
                <Icon name='download' className='size-4' aria-hidden />
                Export CSV
              </button>
            </div>
          </div>

          {data.stale && (
            <p role='alert' className='text-sm text-danger'>
              The map servers did not answer, so these are older saved results.
            </p>
          )}

          <p className='text-sm text-muted'>{TABS.find(({ id }) => id === tab)?.hint}</p>

          <output className='block text-sm text-muted'>
            {pending.length > 0 && `Checking websites: ${pending.length} left…`}
            {pending.length === 0 && failed > 0 && `${failed} website checks failed. Use "Check website".`}
          </output>

          {shown.length > 0 ? (
            <Results leads={shown} pending={pending} onRecheck={recheck} />
          ) : (
            <p className='py-10 text-center text-muted'>
              No businesses here with these filters. Try the other tab or another keyword.
            </p>
          )}

          <footer className='flex flex-wrap items-center justify-between gap-2 text-xs text-muted'>
            <p>
              {data.place} · fetched {new Date(data.fetchedAt).toLocaleString()} · Data ©{' '}
              <a href='https://www.openstreetmap.org/copyright' className='underline'>
                OpenStreetMap contributors
              </a>
            </p>
            <button
              onClick={() => run(search, true)}
              disabled={busy}
              className='flex items-center gap-1.5 py-1 disabled:opacity-50'
            >
              <Icon name='refresh' className='size-3.5' aria-hidden />
              Refresh data
            </button>
          </footer>
        </>
      )}
    </main>
  )
}
