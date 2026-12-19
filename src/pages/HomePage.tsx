import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Flame, CalendarDays, Trophy, Dice5, Heart, ArrowRight } from 'lucide-react'
import { useCatalog } from '../store/useCatalog'
import { useSettings } from '../store/useSettings'
import { fetchHomeCategory, type CatalogueCategory } from '../lib/catalogApi'
import { CUSTOM_GAMES } from '../lib/customGames'
import type { SteamGame } from '../types/steam'
import GameCard from '../components/GameCard'
import CataloguePage from './CataloguePage'

export default function HomePage() {
  const [params] = useSearchParams()
  const q = params.get('q')?.trim() || ''
  const navigate = useNavigate()
  const catalog = useCatalog((s) => s.games)
  const mergeGames = useCatalog((s) => s.mergeGames)
  const wishlist = useSettings((s) => s.wishlist)
  const toggleWishlist = useSettings((s) => s.toggleWishlist)

  const [category, setCategory] = useState<CatalogueCategory>('hot')
  const [remoteCache, setRemoteCache] = useState<Partial<Record<CatalogueCategory, SteamGame[]>>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (q) return
    if (remoteCache[category]?.length) return
    let cancelled = false
    setLoading(true)
    fetchHomeCategory(category, 12, 0)
      .then((items) => {
        if (cancelled || items.length === 0) return
        setRemoteCache((prev) => ({ ...prev, [category]: items }))
        mergeGames(items)
      })
      .catch(() => {
        // seamlessly falls back to local verified catalog
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [category, q, remoteCache, mergeGames])

  if (q) return <CataloguePage />

  const shownGames = useMemo(() => {
    const live = remoteCache[category]
    if (live && live.length > 0) {
      if (category === 'hot') {
        const ids = new Set(CUSTOM_GAMES.map((g) => g.steam_appid))
        return [...CUSTOM_GAMES, ...live.filter((g) => !ids.has(g.steam_appid))].slice(0, 12)
      }
      return live
    }
    const arr = [...catalog]
    if (category === 'weekly') {
      return arr
        .sort((a, b) => (b.metacritic?.score ?? 0) - (a.metacritic?.score ?? 0))
        .slice(0, 12)
    }
    if (category === 'achievements') {
      return arr
        .filter((g) => g.metacritic && g.metacritic.score >= 85)
        .slice(0, 12)
    }
    return arr
      .sort((a, b) => {
        if (a.is_custom && !b.is_custom) return -1
        if (!a.is_custom && b.is_custom) return 1
        return (b.recommendations?.total ?? 0) - (a.recommendations?.total ?? 0)
      })
      .slice(0, 12)
  }, [remoteCache, category, catalog])

  const featured = shownGames[0] ?? catalog[0]
  const featuredLiked = featured ? wishlist.includes(featured.steam_appid) : false

  const surpriseMe = () => {
    const pool = shownGames.length ? shownGames : catalog
    if (!pool.length) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    navigate(`/games/${pick.steam_appid}`)
  }

  const tabs: { key: CatalogueCategory; label: string; icon: React.ReactNode }[] = [
    { key: 'hot', label: 'Hot', icon: <Flame className="h-3.5 w-3.5" /> },
    { key: 'weekly', label: 'Top of the Week', icon: <CalendarDays className="h-3.5 w-3.5" /> },
    { key: 'achievements', label: 'Achievements', icon: <Trophy className="h-3.5 w-3.5" /> },
  ]

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-6 py-6">
      {/* Cinematic Hero */}
      {featured && (
        <section className="relative h-[300px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d0d0d] sm:h-[360px]">
          <img
            src={featured.header_image}
            alt={featured.name}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d0d] via-[#0d0d0d]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-transparent" />

          <div className="relative flex h-full max-w-xl flex-col justify-end p-6 sm:p-9">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#f0f1f7] sm:text-4xl">
              {featured.name}
            </h2>
            {featured.short_description && (
              <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#d0d1d7]/80 sm:text-sm">
                {featured.short_description}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                to={`/games/${featured.steam_appid}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[#0d0d0d] transition hover:bg-white/90"
              >
                View game
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(featured.steam_appid)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/40 px-4 py-2.5 text-xs font-semibold text-[#f0f1f7] backdrop-blur transition hover:bg-white/15"
              >
                <Heart className={`h-3.5 w-3.5 ${featuredLiked ? 'fill-rose-400 text-rose-400' : ''}`} />
                {featuredLiked ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((t) => {
            const active = category === t.key
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setCategory(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-[#0d0d0d]'
                    : 'border border-white/[0.08] bg-[#18181b] text-[#8e919b] hover:border-white/20 hover:text-[#f0f1f7]'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={surpriseMe}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#18181b] px-3.5 py-2 text-xs font-semibold text-[#d0d1d7] transition hover:border-white/25 hover:text-[#f0f1f7]"
        >
          <Dice5 className="h-3.5 w-3.5" />
          Surprise me
        </button>
      </div>

      {/* Section Heading */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[#f0f1f7]">
          {tabs.find((t) => t.key === category)?.label}
        </h3>
        <Link
          to="/catalogue"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#8e919b] transition hover:text-[#f0f1f7]"
        >
          Browse full catalogue
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Grid */}
      {loading && shownGames.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="shimmer aspect-[16/11] rounded-xl border border-white/[0.06]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shownGames.map((g) => (
            <GameCard key={g.steam_appid} game={g} />
          ))}
        </div>
      )}
    </div>
  )
}