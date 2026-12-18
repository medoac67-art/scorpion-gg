import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Menu, Search } from 'lucide-react'
import CommandPalette from './CommandPalette'

function pageTitle(pathname: string): string {
  if (pathname === '/') return 'Home'
  if (pathname.startsWith('/catalogue')) return 'Catalogue'
  if (pathname.startsWith('/sources')) return 'Sources'
  if (pathname.startsWith('/wishlist')) return 'Wishlist'
  if (pathname.startsWith('/settings')) return 'Settings'
  if (pathname.startsWith('/games/')) return 'Game Details'
  return 'Scorpion GG'
}

export default function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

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

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#17171a]/90 px-4 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMenu}
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {location.pathname !== '/' && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-lg p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          <h1 className="truncate text-sm font-semibold text-white/90">
            {pageTitle(location.pathname)}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="flex w-44 items-center gap-2 rounded-lg border border-white/[0.09] bg-[#111113] px-3 py-1.5 text-left text-xs text-white/40 transition hover:border-white/25 hover:text-white/75 sm:w-64"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1 truncate">Search games...</span>
          <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/60 sm:inline">
            Ctrl K
          </kbd>
        </button>
      </header>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  )
}
