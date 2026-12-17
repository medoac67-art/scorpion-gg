import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { STEAM_FEATURED_GAMES, matchesGameQuery, steamCapsuleUrl } from '../lib/steamApi'
import { useSettings } from '../store/useSettings'
import { formatUsdCents } from '../lib/currency'
import { isRtlLang } from '../lib/i18n'
import { Dices, Heart, Search, Settings2, Store, Sun, Moon, X } from 'lucide-react'

function MiniThumb({ src, fallback, alt }: { src: string; fallback: string; alt: string }) {
  const [stage, setStage] = useState<0 | 1 | 2>(0)
  if (stage === 2) {
    return (
      <div className="flex h-10 w-16 shrink-0 items-center justify-center rounded bg-steam-card text-[9px] font-bold text-white/30">
        GG
      </div>
    )
  }
  return (
    <img
      src={stage === 0 ? src : fallback}
      alt={alt}
      onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      className="h-10 w-16 shrink-0 rounded object-cover"
    />
  )
}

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
    if (!open) return
    setQuery('')
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = setTimeout(() => inputRef.current?.focus(), 20)
    return () => {
      clearTimeout(timer)
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  const matches = useMemo(() => {
    const q = query.trim()
    if (!q) return STEAM_FEATURED_GAMES.slice(0, 6)
    return STEAM_FEATURED_GAMES.filter((g) => matchesGameQuery(g, q)).slice(0, 8)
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
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden overscroll-none bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      onWheel={(e) => e.stopPropagation()}
    >
      <div
        className="page-enter w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-steam-dark shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-steam-blue" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isAr ? 'ابحث عن لعبة (مثال: GTA)...' : 'Search games (e.g. GTA)...'}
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

        <div className="overflow-hidden p-3">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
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

          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/35">
            {isAr ? `النتائج (${matches.length})` : `Results (${matches.length})`}
          </p>

          {matches.length > 0 ? (
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {matches.map((g) => (
                <button
                  key={g.steam_appid}
                  type="button"
                  onClick={() => go(`/games/${g.steam_appid}`)}
                  className="flex w-full items-center gap-2.5 rounded-lg bg-white/[0.03] p-2 text-start transition hover:bg-white/10"
                >
                  <MiniThumb
                    src={g.header_image}
                    fallback={steamCapsuleUrl(g.steam_appid)}
                    alt={g.name}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-white">{g.name}</p>
                    <p className="truncate text-[10px] text-white/40">
                      {g.genres.slice(0, 2).map((x) => x.description).join(' · ')}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-bold text-steam-blue">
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
