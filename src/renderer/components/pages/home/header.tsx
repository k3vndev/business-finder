import { Button } from '@components/button'
import { Icon } from '@components/icons'
import { cn } from '@utils'

export type Page = 'search' | 'saved' | 'settings'

interface Props {
  page: Page
  onNavigate: (page: Page) => void
}

const PAGES: { id: Page; label: string }[] = [
  { id: 'search', label: 'Search' },
  { id: 'saved', label: 'Saved' },
  { id: 'settings', label: 'Settings' }
]

export const HeaderSection = ({ page, onNavigate }: Props) => (
  <header className='mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 py-4'>
    <p className='flex items-center gap-2.5 text-base font-semibold'>
      <span className='grid size-8 place-items-center rounded-full bg-accent'>
        <Icon name='search' className='size-4' aria-hidden />
      </span>
      Business Finder
    </p>
    <nav className='flex gap-2'>
      {PAGES.map(({ id, label }) => (
        <Button
          key={id}
          variant={page === id ? 'primary' : 'secondary'}
          aria-current={page === id ? 'page' : undefined}
          onClick={() => onNavigate(id)}
          className={cn('px-5', page !== id && 'text-muted')}
        >
          {label}
        </Button>
      ))}
    </nav>
  </header>
)
