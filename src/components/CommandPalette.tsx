import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { STEAM_FEATURED_GAMES } from '../lib/steamApi'
import { useSettings } from '../store/useSettings'
import { formatUsdCents } from '../lib/currency'
import { isRtlLang } from '../lib/i18n'
import { Dices, Heart, Search, Settings2, Store, Sun, Moon, X } from 'lucide-react'

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const site = useSettings((s) => s.site)
  const setSite = useSettings((s) => s.setSite)
  const currency = site.currency ?? 'USD'
  const isAr = isRtlLang(site.language)

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return STEAM_FEATURED_GAMES.slice(0, 6)
    return STEAM_FEATURED_GAMES.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.genres.some((gn) => gn.description.toLowerCase().includes(q)) ||
        g.developers.some((d) => d.toLowerCase().includes(q)),
    ).slice(0, 8)
  }, [query])

  if (!open) return null

  const go = (path: string) => {
    navigate(path)
    onClose()
  }

  const pickRandom = () => {
    const g = STEAM_FEATURED_GAMES[Math.floor(Math.random() * STEAM_FEATURED_GAMES.length)]
    go(`/games/${g.steam_appid}`)
  }

  const toggleMode = () => {
    setSite({ colorMode: site.colorMode === 'light' ? 'dark' : 'light' })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="page-enter w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-steam-dark shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-steam-blue" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isAr ? 'ابحث عن لعبة أو أمر...' : 'Search games or jump anywhere...'}
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-white/40 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          <div className="mb-2 flex flex-wrap gap-1.5 px-2 pt-1">
            <button
              type="button"
              onClick={() => go('/')}
              className="flex items-center gap-1 rounded-md bg-white/5 px-2.5 py-1 text-xs text-white/70 transition hover:bg-steam-accent/20 hover:text-white"
            >
              <Store className="h-3.5 w-3.5" /> {isAr ? 'المتجر' : 'Store'}
            </button>
            <button
              type="button"
              onClick={() => go('/wishlist')}
              className="flex items-center gap-1 rounded-md bg-white/5 px-2.5 py-1 text-xs text-white/70 transition hover:bg-steam-accent/20 hover:text-white"
            >
              <Heart className="h-3.5 w-3.5" /> {isAr ? 'المفضلة' : 'Wishlist'}
            </button>
            <button
              type="button"
              onClick={() => go('/settings')}
              className="flex items-center gap-1 rounded-md bg-white/5 px-2.5 py-1 text-xs text-white/70 transition hover:bg-steam-accent/20 hover:text-white"
            >
              <Settings2 className="h-3.5 w-3.5" /> {isAr ? 'الإعدادات' : 'Settings'}
            </button>
            <button
              type="button"
              onClick={pickRandom}
              className="flex items-center gap-1 rounded-md bg-white/5 px-2.5 py-1 text-xs text-white/70 transition hover:bg-steam-accent/20 hover:text-white"
            >
              <Dices className="h-3.5 w-3.5" /> {isAr ? 'لعبة عشوائية' : 'Random Game'}
            </button>
            <button
              type="button"
              onClick={toggleMode}
              className="flex items-center gap-1 rounded-md bg-white/5 px-2.5 py-1 text-xs text-white/70 transition hover:bg-steam-accent/20 hover:text-white"
            >
              {site.colorMode === 'light' ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
              {site.colorMode === 'light' ? (isAr ? 'الداكن' : 'Dark') : isAr ? 'الفاتح' : 'Light'}
            </button>
          </div>

          <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white/35">
            {isAr ? 'الألعاب' : 'Games'}
          </p>
          {matches.length > 0 ? (
            <div className="space-y-1">
              {matches.map((g) => (
                <button
                  key={g.steam_appid}
                  type="button"
                  onClick={() => go(`/games/${g.steam_appid}`)}
                  className="flex w-full items-center gap-3 rounded-lg p-2 text-start transition hover:bg-white/5"
                >
                  <img
                    src={g.header_image}
                    alt={g.name}
                    className="h-10 w-16 shrink-0 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{g.name}</p>
                    <p className="truncate text-xs text-white/40">
                      {g.genres.map((x) => x.description).join(' · ')}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-steam-blue">
                    {g.is_free
                      ? isAr
                        ? 'مجانية'
                        : 'Free'
                      : g.price_overview
                        ? formatUsdCents(g.price_overview.final, currency)
                        : ''}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-white/40">
              {isAr ? 'ما لقينا حتى نتيجة.' : 'No matching games found.'}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px] text-white/35">
          <span>Esc {isAr ? 'للإغلاق' : 'to close'}</span>
          <span>Ctrl + K</span>
        </div>
      </div>
    </div>
  )
}
