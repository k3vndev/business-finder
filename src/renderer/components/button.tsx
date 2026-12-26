import { cn } from '@utils'
import type { ClassValue } from 'clsx'

type Variant = 'primary' | 'secondary'

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

const VARIANTS: Record<Variant, ClassValue> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/85',
  secondary: 'bg-surface text-foreground hover:bg-raised'
}

/** A pill button. `primary` is the main action or the active choice. */
export const Button = ({ variant = 'secondary', className, type = 'button', ...props }: Props) => (
  <button
    type={type}
    className={cn(
      'inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm whitespace-nowrap',
      'transition-colors duration-150 disabled:opacity-40 motion-reduce:transition-none',
      VARIANTS[variant],
      className
    )}
    {...props}
  />
)
