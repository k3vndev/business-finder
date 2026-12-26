// Manually imported definitions for icons.
// The py/generate_icons.py script reads from this file to generate the icons map and the Icon component.

type Props = React.SVGProps<SVGSVGElement>

export const Star = (props: Props) => (
  <svg width='24' height='24' viewBox='0 0 24 24' fill='currentColor' {...props}>
    <path stroke='none' d='M0 0h24v24H0z' fill='none' />
    <path d='M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z' />
  </svg>
)

const stroke = {
  width: '24',
  height: '24',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
} as const

export const Search = (props: Props) => (
  <svg {...stroke} {...props}>
    <circle cx='11' cy='11' r='7' />
    <path d='m20 20-3.5-3.5' />
  </svg>
)

export const Phone = (props: Props) => (
  <svg {...stroke} {...props}>
    <path d='M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2' />
  </svg>
)

export const Chat = (props: Props) => (
  <svg {...stroke} {...props}>
    <path d='M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5' />
  </svg>
)

export const Mail = (props: Props) => (
  <svg {...stroke} {...props}>
    <rect x='3' y='5' width='18' height='14' rx='2' />
    <path d='m3 7 9 6 9-6' />
  </svg>
)

export const Globe = (props: Props) => (
  <svg {...stroke} {...props}>
    <circle cx='12' cy='12' r='9' />
    <path d='M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9' />
  </svg>
)

export const MapPin = (props: Props) => (
  <svg {...stroke} {...props}>
    <path d='M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21' />
    <circle cx='12' cy='9.5' r='2.5' />
  </svg>
)

export const Download = (props: Props) => (
  <svg {...stroke} {...props}>
    <path d='M12 4v11m-5-5 5 5 5-5M5 20h14' />
  </svg>
)

export const Refresh = (props: Props) => (
  <svg {...stroke} {...props}>
    <path d='M20 11a8 8 0 0 0-14.5-4L4 9m0-5v5h5M4 13a8 8 0 0 0 14.5 4L20 15m0 5v-5h-5' />
  </svg>
)

export const Folder = (props: Props) => (
  <svg {...stroke} {...props}>
    <path d='M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' />
  </svg>
)

export const Settings = (props: Props) => (
  <svg {...stroke} {...props}>
    <path d='M4 7h10M18 7h2M4 17h2M10 17h10' />
    <circle cx='16' cy='7' r='2' />
    <circle cx='8' cy='17' r='2' />
  </svg>
)

export const Back = (props: Props) => (
  <svg {...stroke} {...props}>
    <path d='M19 12H5m6-6-6 6 6 6' />
  </svg>
)
