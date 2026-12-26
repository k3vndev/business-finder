import { cn } from '@utils'

interface Props<T extends string> {
  label: string
  options: readonly { id: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export const Segmented = <T extends string>({ label, options, value, onChange }: Props<T>) => (
  <fieldset aria-label={label} className='flex rounded-full bg-surface p-1'>
    {options.map(option => (
      <button
        key={option.id}
        type='button'
        aria-pressed={value === option.id}
        onClick={() => onChange(option.id)}
        className={cn(
          'h-8 rounded-full px-3.5 text-sm whitespace-nowrap transition-colors duration-150 motion-reduce:transition-none',
          value === option.id ? 'bg-raised text-foreground' : 'text-muted hover:text-foreground'
        )}
      >
        {option.label}
      </button>
    ))}
  </fieldset>
)
