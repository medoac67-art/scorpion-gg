import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Heart, Info, Keyboard, Moon, Search, Settings2, Sparkles, Store, Sun } from 'lucide-react'
import { useState } from 'react'
import { useSettings } from '../store/useSettings'
import { useLibrary } from '../store/useLibrary'
import BrandIcon from './BrandIcon'
import { LANGUAGE_OPTIONS, isRtlLang, useT } from '../lib/i18n'
import { playToggleSound } from '../lib/soundFx'

export default function Header({
  onOpenCommand,
  onOpenShortcuts,
}: {
  onOpenCommand?: () => void
  onOpenShortcuts?: () => void
}) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const site = useSettings((s) => s.site)
  const setSite = useSettings((s) => s.setSite)
  const wishlistCount = useLibrary((s) => s.wishlist.length)
  const t = useT(site.language)

  const siteTitle = site.siteTitle.trim() || 'Scorpion GG'
  const words = siteTitle.split(/\s+/)
  const firstPart = words.slice(0, -1).join(' ')
  const lastPart = words.length > 1 ? words[words.length - 1] : ''

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
      isActive
        ? 'bg-steam-accent/15 text-steam-blue'
        : 'text-white/60 hover:bg-white/5 hover:text-white/90'
    }`

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition ${
      isActive ? 'bg-steam-accent/20 text-steam-blue' : 'text-white/50 hover:text-white'
    }`

  const toggleMode = () => {
    const next = (site.colorMode ?? 'dark') === 'light' ? 'dark' : 'light'
    setSite({ colorMode: next })
    playToggleSound(next === 'light')
  }

  return (
    <header className="no-print sticky top-0 z-50 border-b border-black/40 bg-steam-bg shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <BrandIcon pack={site.iconPack} theme={site.theme} size="md" />
          <span className="text-lg font-bold tracking-tight text-white">
            {words.length > 1 ? (
              <>
                {firstPart} <span className="text-steam-blue">{lastPart}</span>
              </>
            ) : (
              siteTitle
            )}
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
          <NavLink to="/" end className={navClass}>
            <Store className="h-4 w-4" />
            {t.store}
          </NavLink>
          <NavLink to="/wishlist" className={navClass}>
            <Heart className="h-4 w-4" />
            {t.wishlist}
            {wishlistCount > 0 && (
              <span className="rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                {wishlistCount}
              </span>
            )}
          </NavLink>
          <NavLink to="/changelog" className={navClass}>
            <Sparkles className="h-4 w-4" />
            {t.changelog}
          </NavLink>
          <NavLink to="/about" className={navClass}>
            <Info className="h-4 w-4" />
            {t.about}
          </NavLink>
          <NavLink to="/settings" className={navClass}>
            <Settings2 className="h-4 w-4" />
            {t.settings}
          </NavLink>
        </nav>

        <div className="flex flex-1 items-center justify-end gap-1.5 sm:flex-none">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const trimmed = q.trim()
              navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/')
              setQ('')
            }}
            className="relative flex-1 sm:w-44 md:w-52"
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40 rtl:left-auto rtl:right-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full rounded-lg border border-white/10 bg-steam-dark px-3 py-2 ps-9 text-sm text-white outline-none placeholder:text-white/30 focus:border-steam-blue/60"
            />
          </form>

          {onOpenCommand && (
            <button
              type="button"
              onClick={onOpenCommand}
              title="Quick Search (Ctrl+K)"
              aria-label="Open command palette"
              className="hidden h-9 shrink-0 items-center rounded-lg border border-white/10 bg-steam-dark px-2 text-[11px] font-bold text-white/60 transition hover:border-steam-blue/50 hover:text-white sm:flex"
            >
              Ctrl+K
            </button>
          )}

          {onOpenShortcuts && (
            <button
              type="button"
              onClick={onOpenShortcuts}
              title="Keyboard shortcuts (?)"
              aria-label="Keyboard shortcuts"
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-steam-dark text-white/70 transition hover:border-steam-blue/50 hover:text-white md:flex"
            >
              <Keyboard className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleMode}
            title={(site.colorMode ?? 'dark') === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label="Toggle dark or light mode"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-steam-dark text-white/80 transition hover:border-steam-blue/50 hover:text-white"
          >
            {(site.colorMode ?? 'dark') === 'light' ? (
              <Moon className="h-4 w-4 text-steam-blue" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>

          <select
            aria-label="Language"
            value={site.language}
            onChange={(e) => setSite({ language: e.target.value as typeof site.language })}
            className="hidden h-9 max-w-[115px] rounded-lg border border-white/10 bg-steam-dark px-2 text-xs font-semibold text-white/80 outline-none focus:border-steam-blue/60 sm:block"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSite({ language: isRtlLang(site.language) ? 'en-US' : 'ar-MA' })}
            className="flex h-9 shrink-0 items-center rounded-lg border border-white/10 bg-steam-dark px-2 text-xs font-bold text-steam-blue sm:hidden"
            aria-label="Toggle language"
          >
            {isRtlLang(site.language) ? 'EN' : 'AR'}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Bar */}
      <nav className="flex items-center gap-1 border-t border-black/30 bg-steam-dark/60 px-2 py-1.5 lg:hidden" aria-label="Mobile navigation">
        <NavLink to="/" end className={mobileNavClass}>
          <Store className="h-3.5 w-3.5" />
          {t.store}
        </NavLink>
        <NavLink to="/wishlist" className={mobileNavClass}>
          <Heart className="h-3.5 w-3.5" />
          {t.wishlist}
          {wishlistCount > 0 && (
            <span className="rounded-full bg-rose-500/20 px-1 text-[10px] font-bold text-rose-300">
              {wishlistCount}
            </span>
          )}
        </NavLink>
        <NavLink to="/changelog" className={mobileNavClass}>
          <Sparkles className="h-3.5 w-3.5" />
          {t.changelog}
        </NavLink>
        <NavLink to="/about" className={mobileNavClass}>
          <Info className="h-3.5 w-3.5" />
          {t.about}
        </NavLink>
        <NavLink to="/settings" className={mobileNavClass}>
          <Settings2 className="h-3.5 w-3.5" />
          {t.settings}
        </NavLink>
      </nav>
    </header>
  )
}
