import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Search, Heart, Settings } from 'lucide-react'
import { useSettings } from '../store/useSettings'
import CommandPalette from './CommandPalette'

function ScorpionMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 19c3 0 5-2 5-5s-2-5-5-5-5 2-5 5 2 5 5 5Z" />
      <path d="M12 9V6c0-2 1.5-3 3-3h1" />
      <path d="M16 3l2 1-1 2" />
      <path d="M7 12L4 9l1-3" />
      <path d="M17 12l3-3-1-3" />
      <path d="M7 16l-3 2" />
      <path d="M17 16l3 2" />
    </svg>
  )
}

export default function Header() {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const siteTitle = useSettings((s) => s.site.siteTitle) || 'Scorpion GG'
  const wishlistCount = useSettings((s) => s.wishlist.length)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive ? 'bg-steam-accent/15 text-steam-blue' : 'text-white/60 hover:bg-white/5 hover:text-white'
    }`

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-black/40 bg-steam-bg/95 shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-steam-accent/15 text-steam-blue ring-1 ring-steam-blue/30">
              <ScorpionMark />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">{siteTitle}</span>
              <span className="rounded-md bg-steam-blue/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-steam-blue">
                v6
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <NavLink to="/" end className={navClass}>
              Store
            </NavLink>
            <NavLink to="/wishlist" className={navClass}>
              <Heart className="h-3.5 w-3.5" />
              Wishlist
              {wishlistCount > 0 && (
                <span className="rounded-full bg-steam-blue/20 px-1.5 text-[10px] font-bold text-steam-blue">
                  {wishlistCount}
                </span>
              )}
            </NavLink>
            <NavLink to="/settings" className={navClass}>
              <Settings className="h-3.5 w-3.5" />
              Settings
            </NavLink>
          </nav>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex flex-1 items-center gap-2 rounded-lg border border-white/10 bg-steam-dark px-3 py-2 text-left text-sm text-white/40 transition hover:border-steam-blue/50 hover:text-white/70 sm:max-w-xs"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">Search all Steam games…</span>
            <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/60 sm:inline">
              Ctrl K
            </kbd>
          </button>
        </div>
      </header>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  )
}
