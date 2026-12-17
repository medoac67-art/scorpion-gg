import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Megaphone, X } from 'lucide-react'

const ANNOUNCEMENTS = [
  {
    text: 'Steam Theme is available — try it now in Settings!',
    cta: 'Try Steam Theme',
    to: '/settings',
  },
  {
    text: 'New Apple Glass UI theme is live with frosted glass cards!',
    cta: 'Switch Theme',
    to: '/settings',
  },
  {
    text: 'Scorpion GG v5 is here — 22 languages & Arabic dialects supported!',
    cta: 'See Changelog',
    to: '/changelog',
  },
  {
    text: 'Switch icon packs: Default, Lucide, Windows, macOS, Steam Deck & Ubuntu!',
    cta: 'Icon Packs',
    to: '/settings',
  },
  {
    text: 'Press Ctrl + K anywhere to open instant search & commands.',
    cta: 'About',
    to: '/about',
  },
]

export default function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(
    () => typeof window !== 'undefined' && localStorage.getItem('scorpion-gg-ann-dismissed') === '1',
  )
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    if (dismissed) return
    const timer = window.setInterval(() => {
      setIdx((i) => (i + 1) % ANNOUNCEMENTS.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [dismissed])

  if (dismissed) return null
  const item = ANNOUNCEMENTS[idx]

  const close = () => {
    setDismissed(true)
    try {
      localStorage.setItem('scorpion-gg-ann-dismissed', '1')
    } catch {
      // ignore
    }
  }

  return (
    <div className="no-print border-b border-steam-blue/20 bg-steam-accent/15 px-4 py-1.5 text-xs text-white/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center">
          <Megaphone className="h-3.5 w-3.5 shrink-0 text-steam-blue" />
          <span className="truncate font-medium">{item.text}</span>
          <Link
            to={item.to}
            className="shrink-0 rounded bg-steam-accent px-2 py-0.5 text-[11px] font-bold text-white transition hover:bg-steam-blue"
          >
            {item.cta}
          </Link>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Dismiss announcement"
          className="shrink-0 rounded p-0.5 text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
