import { Button } from '@components/button'
import { Icon } from '@components/icons'

interface Props {
  inSettings: boolean
  onNavigate: (inSettings: boolean) => void
}

const PAGES = [
  { label: 'Search', settings: false },
  { label: 'Settings', settings: true }
]

export const HeaderSection = ({ inSettings, onNavigate }: Props) => (
  <header className='mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 py-4'>
    <p className='flex items-center gap-2.5 text-base font-semibold'>
      <span className='grid size-8 place-items-center rounded-full bg-accent'>
        <Icon name='search' className='size-4' aria-hidden />
      </span>
      Business Finder
    </p>
    <nav className='flex gap-2'>
      {PAGES.map(page => (
        <Button
          key={page.label}
          variant={inSettings === page.settings ? 'primary' : 'secondary'}
          aria-current={inSettings === page.settings ? 'page' : undefined}
          onClick={() => onNavigate(page.settings)}
          className={inSettings === page.settings ? 'px-5' : 'px-5 text-muted'}
        >
          {page.label}
        </Button>
      ))}
    </nav>
  </header>
)
