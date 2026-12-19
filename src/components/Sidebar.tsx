import { useMemo, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  Home,
  LayoutGrid,
  Download,
  Heart,
  Settings,
  Search,
  X,
} from 'lucide-react'
import { useSettings } from '../store/useSettings'
import { useCatalog } from '../store/useCatalog'

function ScorpionMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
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

export default function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean
  onCloseMobile: () => void
}) {
  const siteTitle = useSettings((s) => s.site.siteTitle) || 'Scorpion GG'
  const wishlist = useSettings((s) => s.wishlist)
  const games = useCatalog((s) => s.games)
  const [libFilter, setLibFilter] = useState('')

  const savedGames = useMemo(() => {
    const q = libFilter.trim().toLowerCase()
    return games
      .filter((g) => wishlist.includes(g.steam_appid))
      .filter((g) => !q || g.name.toLowerCase().includes(q))
  }, [games, wishlist, libFilter])

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
      isActive
        ? 'bg-white/10 text-white'
        : 'text-white/55 hover:bg-white/[0.06] hover:text-white/90'
    }`

  const sidebarBody = (
    <aside className="flex h-full w-[240px] shrink-0 flex-col border-r border-white/[0.07] bg-[#111113]">
      {/* Brand */}
      <div className="flex items-center justify-between px-4 py-4">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 text-white transition hover:opacity-90"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#111113]">
            <ScorpionMark />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight">{siteTitle}</p>
            <p className="text-[10px] font-medium text-white/40">Web Edition · v6.5</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1 text-white/40 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Nav */}
      <nav className="space-y-0.5 px-3">
        <NavLink to="/" end className={navItemClass} onClick={onCloseMobile}>
          <Home className="h-4 w-4" />
          Home
        </NavLink>
        <NavLink to="/catalogue" className={navItemClass} onClick={onCloseMobile}>
          <LayoutGrid className="h-4 w-4" />
          Catalogue
        </NavLink>
        <NavLink to="/sources" className={navItemClass} onClick={onCloseMobile}>
          <Download className="h-4 w-4" />
          Sources
        </NavLink>
        <NavLink to="/wishlist" className={navItemClass} onClick={onCloseMobile}>
          <Heart className="h-4 w-4" />
          <span className="flex-1">Wishlist</span>
          {wishlist.length > 0 && (
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/80">
              {wishlist.length}
            </span>
          )}
        </NavLink>
        <NavLink to="/settings" className={navItemClass} onClick={onCloseMobile}>
          <Settings className="h-4 w-4" />
          Settings
        </NavLink>
      </nav>

      {/* Saved Games Sidebar List (Hydra-style) */}
      <div className="mt-5 flex min-h-0 flex-1 flex-col border-t border-white/[0.06] px-3 pt-4">
        <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-white/35">
          Saved List
        </p>
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
          <input
            value={libFilter}
            onChange={(e) => setLibFilter(e.target.value)}
            placeholder="Filter saved..."
            className="w-full rounded-lg border border-white/[0.08] bg-[#18181b] py-1.5 pl-8 pr-2.5 text-xs text-white outline-none placeholder:text-white/30 focus:border-white/25"
          />
        </div>

        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto pb-4 pr-1">
          {savedGames.length > 0 ? (
            savedGames.map((g) => (
              <Link
                key={g.steam_appid}
                to={`/games/${g.steam_appid}`}
                onClick={onCloseMobile}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-white/65 transition hover:bg-white/[0.07] hover:text-white"
              >
                <img
                  src={g.header_image}
                  alt=""
                  loading="lazy"
                  className="h-5 w-8 shrink-0 rounded object-cover bg-white/5"
                  onError={(e) => {
                    ;(e.currentTarget as HTMLImageElement).style.opacity = '0.15'
                  }}
                />
                <span className="truncate">{g.name}</span>
              </Link>
            ))
          ) : (
            <p className="px-2 py-4 text-center text-[11px] text-white/30">
              {wishlist.length === 0 ? 'Save games to pin them here' : 'No match'}
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-white/[0.06] px-4 py-3 text-[11px] text-white/30">
        {siteTitle} · v6.5
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden h-screen sticky top-0 lg:block">{sidebarBody}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  )
}
