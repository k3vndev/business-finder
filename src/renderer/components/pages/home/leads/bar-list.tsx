import type { Count } from './summary-data'

interface Props {
  title: string
  items: Count[]
  /** What a full bar stands for */
  total: number
}

/** Horizontal bars in one color: every row is named and numbered, so color carries no meaning */
export const BarList = ({ title, items, total }: Props) => (
  <section className='min-w-0'>
    <h3 className='mb-3 text-xs text-muted'>{title}</h3>
    <ul className='space-y-2'>
      {items.map(({ label, value }) => (
        <li
          key={label}
          title={`${label}: ${value} of ${total}`}
          className='grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 text-xs'
        >
          <span className='truncate'>{label}</span>
          <span className='h-2' aria-hidden>
            <span
              className='block h-full rounded-r-sm bg-accent-bright'
              style={{ width: `${total ? (value / total) * 100 : 0}%` }}
            />
          </span>
          <span className='text-right tabular-nums'>{value}</span>
        </li>
      ))}
    </ul>
  </section>
)
