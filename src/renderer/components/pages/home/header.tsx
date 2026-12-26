import { Icon } from '@components/icons'

interface Props {
  inSettings: boolean
  onToggle: () => void
}

export const HeaderSection = ({ inSettings, onToggle }: Props) => (
  <header className='border-b border-line bg-surface'>
    <div className='mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3'>
      <h1 className='font-semibold'>Business Finder</h1>
      <button onClick={onToggle} className='flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-muted'>
        <Icon name={inSettings ? 'back' : 'settings'} className='size-4' aria-hidden />
        {inSettings ? 'Back to search' : 'Settings'}
      </button>
    </div>
  </header>
)
