import { Button } from '@components/button'
import { Icon } from '@components/icons'
import { Segmented } from '@components/segmented'
import type { TrackingStore } from '@hooks'
import { CATEGORIES, DEFAULT_CITY } from '@shared/categories'
import type { SearchResponse } from '@types'
import { useState } from 'react'
import { exportCsv } from './export-csv'
import { type PriorityFilter, type Tab, tabOf, toLeads } from './leads-list'
import { Results } from './results'
import { SearchForm } from './search-form'
import { type StatusFilter, StatusSelect } from './status-filter'
import { Summary } from './summary'
import { useAudits } from './use-audits'

const TABS = [
  { id: 'redesign', label: 'Redesign', hint: 'Businesses with a website of their own.' },
  {
    id: 'new',
    label: 'New website',
    hint: 'No website of its own found. Check before contacting: the map may be incomplete.'
  }
] as const

const PRIORITY_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Medium' },
  { id: 'low', label: 'Low' }
] as const

interface Search {
  city: string
  query: string
}

interface Props {
  tracking: TrackingStore
}

export const LeadsSection = ({ tracking }: Props) => {
  const [city, setCity] = useState(DEFAULT_CITY)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<Search>()
  const [data, setData] = useState<SearchResponse>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState<Tab>('redesign')
  const [onlyPhone, setOnlyPhone] = useState(false)
  const [priority, setPriority] = useState<PriorityFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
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

  const statusOf = (id: string) => tracking.records[id]?.status ?? 'new'
  // Rejected leads stay out of sight unless asked for
  const leads = toLeads(data?.businesses ?? [], audits).filter(
    lead => (statusOf(lead.business.id) === 'rejected') === (status === 'rejected')
  )
  const groups = {
    redesign: leads.filter(lead => tabOf(lead) === 'redesign'),
    new: leads.filter(lead => tabOf(lead) === 'new')
  }
  const shown = groups[tab].filter(
    lead =>
      (!onlyPhone || lead.business.phone) &&
      (priority === 'all' || lead.score?.priority === priority) &&
      (status === 'all' || statusOf(lead.business.id) === status)
  )

  const title = CATEGORIES.find(({ id }) => id === search?.query)?.label ?? search?.query

  return (
    <main className='mx-auto w-full max-w-6xl flex-1 space-y-6 px-6 pt-2 pb-8'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <h1 className='text-3xl'>
          {title ? <span className='first-letter:uppercase'>{title}</span> : 'Find your next client'}
          {search && <span className='text-muted'> in {search.city.split(',')[0]}</span>}
        </h1>
        {data && (
          <Segmented
            label='List'
            options={TABS.map(({ id, label }) => ({ id, label: `${label} (${groups[id].length})` }))}
            value={tab}
            onChange={setTab}
          />
        )}
      </div>

      <SearchForm
        city={city}
        query={query}
        busy={busy}
        activeQuery={search?.query}
        onCityChange={setCity}
        onQueryChange={setQuery}
        onSearch={value => run({ city, query: value })}
      />

      <output className='block text-sm text-muted empty:hidden'>
        {busy && 'Searching OpenStreetMap. This can take up to a minute…'}
      </output>

      {error && (
        <div role='alert' className='flex flex-wrap items-center gap-3 rounded-2xl bg-surface p-4 text-sm'>
          <p className='text-danger'>{error}</p>
          {search && (
            <Button onClick={() => run(search)} disabled={busy} className='h-8 bg-raised'>
              Try again
            </Button>
          )}
        </div>
      )}

      {!data && !busy && !error && (
        <p className='py-16 text-center text-muted'>Pick a category or type a keyword to find businesses.</p>
      )}

      {data && search && (
        <>
          {data.stale && (
            <p role='alert' className='text-sm text-danger'>
              The map servers did not answer, so these are older saved results.
            </p>
          )}

          {groups[tab].length > 0 && (
            <Summary leads={groups[tab]} tab={tab} priority={priority} onPriority={setPriority} />
          )}

          <div className='flex flex-wrap items-center justify-between gap-3'>
            <p className='text-sm text-muted'>{TABS.find(({ id }) => id === tab)?.hint}</p>
            <div className='flex flex-wrap items-center gap-2'>
              <Segmented
                label='Priority'
                options={PRIORITY_OPTIONS}
                value={priority}
                onChange={setPriority}
              />
              <StatusSelect value={status} onChange={setStatus} />
              <Button
                variant={onlyPhone ? 'primary' : 'secondary'}
                aria-pressed={onlyPhone}
                onClick={() => setOnlyPhone(current => !current)}
              >
                <Icon name='phone' className='size-4' aria-hidden />
                Has phone
              </Button>
              <Button
                onClick={() => exportCsv(shown, `${search.query} ${tab} ${search.city}`, tracking.records)}
                disabled={shown.length === 0}
              >
                <Icon name='download' className='size-4' aria-hidden />
                Export CSV
              </Button>
            </div>
          </div>

          <output className='block text-sm text-info empty:hidden'>
            {pending.length > 0 && `Checking websites: ${pending.length} left…`}
            {pending.length === 0 && failed > 0 && `${failed} website checks failed. Use "Check website".`}
          </output>

          <p role='alert' className='text-sm text-danger empty:hidden'>
            {tracking.error}
          </p>

          {shown.length > 0 ? (
            <Results leads={shown} pending={pending} tracking={tracking} onRecheck={recheck} />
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
            <Button onClick={() => run(search, true)} disabled={busy} className='h-8'>
              <Icon name='refresh' className='size-3.5' aria-hidden />
              Refresh data
            </Button>
          </footer>
        </>
      )}
    </main>
  )
}
