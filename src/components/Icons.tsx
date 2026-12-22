import type { ReactNode } from 'react'

type Name =
  | 'search'
  | 'chevron'
  | 'star'
  | 'close'
  | 'plus'
  | 'trash'
  | 'pin'
  | 'clock'
  | 'home'
  | 'user'
  | 'heart'
  | 'arrow'
  | 'menu'
  | 'grid'
  | 'comment'
  | 'lock'
  | 'bookmark'
  | 'send'
  | 'camera'
  | 'feed'

const PATHS: Record<Name, ReactNode> = {
  search: <path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm9.5 1.5-4.8-4.8" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  star: <path d="m12 3.2 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.6 7.2 18.1l.9-5.4L4.2 8.9l5.4-.8L12 3.2Z" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="m7 7 1 13h8l1-13" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.1" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5l3 2" />
    </>
  ),
  home: (
    <>
      <path d="m4 11 8-7 8 7" />
      <path d="M6 10.5V20h12v-9.5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="9" r="3.1" />
      <path d="M5.6 19.2c1.3-2.8 3.4-4.2 6.4-4.2s5.1 1.4 6.4 4.2" />
    </>
  ),
  heart: <path d="M12 20s-7-4.35-7-9.1A3.9 3.9 0 0 1 12 8.2a3.9 3.9 0 0 1 7 2.7C19 15.65 12 20 12 20Z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  menu: (
    <>
      <path d="M5 8h14" />
      <path d="M5 12h14" />
      <path d="M8 16h11" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="6.2" height="6.2" rx="1" />
      <rect x="13.8" y="4" width="6.2" height="6.2" rx="1" />
      <rect x="4" y="13.8" width="6.2" height="6.2" rx="1" />
      <rect x="13.8" y="13.8" width="6.2" height="6.2" rx="1" />
    </>
  ),
  comment: <path d="M5 6.5h14v9.2H9.2L5 19.2V6.5Z" />,
  lock: (
    <>
      <rect x="5.5" y="11" width="13" height="9" rx="1.6" />
      <path d="M8.2 11V8.2a3.8 3.8 0 0 1 7.6 0V11" />
    </>
  ),
  bookmark: <path d="M7 4.5h10v15.2L12 16.2 7 19.7V4.5Z" />,
  send: (
    <>
      <path d="M4.5 12 19.5 5.2 14.2 19.2 11.4 13.1 4.5 12Z" />
      <path d="m11.4 13.1 8.1-7.9" />
    </>
  ),
  camera: (
    <>
      <path d="M4.5 8.5h3.1l1.3-2h6.2l1.3 2H19.5v10H4.5v-10Z" />
      <circle cx="12" cy="13.2" r="3.1" />
    </>
  ),
  feed: (
    <>
      <rect x="4.5" y="4.5" width="15" height="6.2" rx="1.2" />
      <rect x="4.5" y="13.3" width="15" height="6.2" rx="1.2" />
    </>
  ),
}

export function Icon({ name, size = 20, filled = false }: { name: Name; size?: number; filled?: boolean }) {
  const solid = filled && (name === 'heart' || name === 'star' || name === 'bookmark')
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={solid ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={solid ? 0 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}
