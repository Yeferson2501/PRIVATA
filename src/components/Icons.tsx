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
  | 'whatsapp'
  | 'telegram'
  | 'services'
  | 'bolt'
  | 'nearby'
  | 'flame'
  | 'flag'
  | 'pen'
  | 'sitemap'
  | 'file'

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
  whatsapp: (
    <path d="M12.04 3.1A8.86 8.86 0 0 0 3.2 11.9c0 1.56.41 3.08 1.2 4.42L3.1 20.9l4.7-1.23a8.9 8.9 0 0 0 4.24 1.08h.01A8.86 8.86 0 0 0 20.9 11.9 8.86 8.86 0 0 0 12.04 3.1Zm5.16 12.55c-.22.61-1.26 1.12-1.74 1.19-.45.07-1.02.1-1.64-.1-.38-.12-.86-.28-1.49-.55-2.62-1.13-4.33-3.77-4.46-3.95-.13-.17-1.06-1.41-1.06-2.69 0-1.28.67-1.91.91-2.17.23-.26.51-.32.68-.32h.49c.16 0 .37-.06.58.44.21.52.73 1.8.79 1.93.06.13.1.29.02.46-.09.18-.13.29-.25.44-.13.15-.27.34-.38.46-.12.12-.25.26-.11.51.14.25.64 1.05 1.37 1.7.94.84 1.74 1.1 1.99 1.22.25.12.39.1.53-.06.14-.18.61-.71.77-.95.16-.24.32-.2.55-.12.22.08 1.39.66 1.63.78.24.12.4.18.45.28.06.1.06.58-.15 1.19Z" />
  ),
  telegram: (
    <path d="M20.7 4.4 3.55 11.05c-1.17.46-1.16 1.11-.21 1.4l4.4 1.37 1.7 5.2c.21.59.11.82.73.82.48 0 .69-.22.96-.48l2.3-2.24 4.78 3.53c.88.49 1.51.23 1.73-.82l3.13-14.73c.32-1.29-.49-1.87-1.42-1.6ZM9.55 13.7l-.28 3.13 1.56-2.12 6.94-6.27c.31-.28.06-.42-.18-.26L9.55 13.7Z" />
  ),
  services: (
    <>
      <path d="M8 7h12" />
      <path d="M8 12h12" />
      <path d="M8 17h12" />
      <path d="M4.5 7h.01" />
      <path d="M4.5 12h.01" />
      <path d="M4.5 17h.01" />
    </>
  ),
  bolt: <path d="M13 3 5.8 13.2h5.1L11 21l7.2-10.2h-5.1L13 3Z" />,
  nearby: (
    <>
      <circle cx="12" cy="8.2" r="2.4" />
      <path d="M7.2 19.2c.9-2.6 2.6-3.9 4.8-3.9s3.9 1.3 4.8 3.9" />
      <path d="M12 21s6.2-5.2 6.2-9.4A6.2 6.2 0 0 0 5.8 11.6C5.8 15.8 12 21 12 21Z" />
    </>
  ),
  flame: <path d="M12 20.2c3.4 0 5.8-2.3 5.8-5.6 0-3.4-2.4-5.2-3.5-7.6-.3 1.8-1.3 3-2.6 3.6.2-2.4-.6-4.6-2.5-6.6C8.4 6.2 6.2 8.8 6.2 12c0 4.4 2.5 8.2 5.8 8.2Z" />,
  flag: (
    <>
      <path d="M6 20.5V4.5" />
      <path d="M6 5.2h10.2l-1.8 3.4 1.8 3.4H6" />
    </>
  ),
  pen: (
    <>
      <path d="M5 19.2 6.4 14 16.8 3.6a1.8 1.8 0 0 1 2.6 2.6L9 16.6 5 19.2Z" />
      <path d="m14.6 5.8 3.6 3.6" />
    </>
  ),
  sitemap: (
    <>
      <circle cx="12" cy="5.2" r="1.8" />
      <circle cx="6.2" cy="18.6" r="1.8" />
      <circle cx="17.8" cy="18.6" r="1.8" />
      <path d="M12 7v4.2H6.2v5.4" />
      <path d="M12 11.2h5.8v5.4" />
    </>
  ),
  file: (
    <>
      <path d="M7 3.8h7.2L19 8.6V20.2H7V3.8Z" />
      <path d="M14.2 3.8V8.6H19" />
    </>
  ),
}

export type IconName = Name

export function Icon({ name, size = 20, filled = false }: { name: Name; size?: number; filled?: boolean }) {
  const brand = name === 'whatsapp' || name === 'telegram'
  const solid = brand || (filled && (name === 'heart' || name === 'star' || name === 'bookmark'))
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
