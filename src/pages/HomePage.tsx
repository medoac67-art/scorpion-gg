import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useSettings } from '../store/useSettings'
import { useLibrary } from '../store/useLibrary'
import { checkGameCompatibility } from '../lib/specCheck'
import { formatUsdCents } from '../lib/currency'
import type { SearchFilters, SteamGame } from '../types/steam'
import { STEAM_FEATURED_GAMES, matchesGameQuery } from '../lib/steamApi'
import { useT } from '../lib/i18n'
import GameCard from '../components/GameCard'
import FiltersBar from '../components/FiltersBar'
import HeroSlider from '../components/HeroSlider'
import QuickPreviewModal from '../components/QuickPreviewModal'
import { Flame, HardDrive, SearchX, Sparkles, Star, Tag } from 'lucide-react'

function parseYear(dateStr?: string): number | null {
  if (!dateStr) return null
  const m = dateStr.match(/\b(19|20)\d{2}\b/)
  return m ? Number(m[0]) : null
}

function parseStorageGb(req?: string): number | null {
  if (!req) return null
  const gbMatch = req.match(/Storage:\s*(\d+(?:\.\d+)?)\s*GB/i)
  if (gbMatch) return Number(gbMatch[1])
  const mbMatch = req.match(/Storage:\s*(\d+)\s*MB/i)
  if (mbMatch) return Number(mbMatch[1]) / 1024
  return null
}

function sortGames(games: SteamGame[], sort?: SearchFilters['sort']): SteamGame[] {
  const arr = [...games]
  switch (sort) {
    case 'rating':
      return arr.sort((a, b) => (b.metacritic?.score ?? 0) - (a.metacritic?.score ?? 0))
    case 'release':
      return arr.sort(
        (a, b) =>
          new Date(b.release_date.date || 0).getTime() -
          new Date(a.release_date.date || 0).getTime(),
      )
    case 'name':
      return arr.sort((a, b) => a.name.localeCompare(b.name))
    default:
      return arr.sort((a, b) => (b.recommendations?.total ?? 0) - (a.recommendations?.total ?? 0))
  }
}

export default function HomePage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const q = params.get('q')?.trim().toLowerCase()
  const site = useSettings((s) => s.site)
  const catalog = useSettings((s) => s.catalog)
  const cardView = useSettings((s) => s.display.cardView)
  const focusMode = useSettings((s) => s.display.focusMode ?? false)
  const pcSpecs = useLibrary((s) => s.pcSpecs)
  const currency = site.currency ?? 'USD'
  const t = useT(site.language)
  const [filters, setFilters] = useState<SearchFilters>({})
  const [page, setPage] = useState(1)
  const [previewGame, setPreviewGame] = useState<SteamGame | null>(null)
  const [jumpInput, setJumpInput] = useState('')
  const itemsPerPage = catalog.itemsPerPage || 96

  useEffect(() => {
    setPage(1)
  }, [
    q,
    filters,
    catalog.defaultPlatform,
    catalog.showFreeGames,
    catalog.showComingSoon,
    catalog.minMetacritic,
    catalog.sortBy,
    itemsPerPage,
  ])

  const effectiveFilters: SearchFilters = useMemo(
    () => ({
      ...filters,
      platform: filters.platform ?? catalog.defaultPlatform,
      sort: filters.sort ?? catalog.sortBy,
    }),
    [filters, catalog.defaultPlatform, catalog.sortBy],
  )

  const featuredSlides = useMemo(
    () =>
      [...STEAM_FEATURED_GAMES]
        .sort((a, b) => (b.metacritic?.score ?? 0) - (a.metacritic?.score ?? 0))
        .slice(0, 5),
    [],
  )

  const hotDeals = useMemo(
    () =>
      STEAM_FEATURED_GAMES.filter(
        (g) => !g.is_free && (g.price_overview?.discount_percent ?? 0) >= 50,
      )
        .sort(
          (a, b) =>
            (b.price_overview?.discount_percent ?? 0) - (a.price_overview?.discount_percent ?? 0),
        )
        .slice(0, 4),
    [],
  )

  const topRatedGames = useMemo(
    () =>
      [...STEAM_FEATURED_GAMES]
        .filter((g) => (g.metacritic?.score ?? 0) >= 90)
        .sort((a, b) => (b.metacritic?.score ?? 0) - (a.metacritic?.score ?? 0))
        .slice(0, 4),
    [],
  )

  const under10Games = useMemo(
    () =>
      STEAM_FEATURED_GAMES.filter(
        (g) => !g.is_free && g.price_overview && g.price_overview.final <= 1000,
      ).slice(0, 4),
    [],
  )

  const lightGames = useMemo(
    () =>
      STEAM_FEATURED_GAMES.filter((g) => {
        const gb = parseStorageGb(g.pc_requirements?.minimum)
        return gb !== null && gb <= 15
      }).slice(0, 4),
    [],
  )

  const allGames = useMemo(() => {
    let list: SteamGame[] = q
      ? STEAM_FEATURED_GAMES.filter(
          (g) => matchesGameQuery(g, q),
        )
      : STEAM_FEATURED_GAMES

    if (!catalog.showFreeGames) list = list.filter((g) => !g.is_free)
    if (!catalog.showComingSoon) list = list.filter((g) => !g.release_date.coming_soon)
    if (catalog.minMetacritic > 0) {
      list = list.filter((g) => (g.metacritic?.score ?? 0) >= catalog.minMetacritic)
    }

    // Multi-tag genres (must match ALL selected tags)
    const tagList = effectiveFilters.genres ?? []
    if (tagList.length > 0) {
      list = list.filter((g) =>
        tagList.every((tag) => g.genres.some((gn) => gn.description === tag)),
      )
    } else if (effectiveFilters.genre) {
      list = list.filter((g) => g.genres.some((x) => x.description === effectiveFilters.genre))
    }

    const activePlatform = effectiveFilters.platform ?? catalog.defaultPlatform
    if (activePlatform === 'windows') list = list.filter((g) => g.platforms.windows)
    if (activePlatform === 'mac') list = list.filter((g) => g.platforms.mac)
    if (activePlatform === 'linux') list = list.filter((g) => g.platforms.linux)
    if (activePlatform === 'free') list = list.filter((g) => g.is_free)

    // Price Range
    if (effectiveFilters.priceRange === 'free') {
      list = list.filter((g) => g.is_free)
    } else if (effectiveFilters.priceRange === 'under10') {
      list = list.filter((g) => g.is_free || (g.price_overview?.final ?? 999999) <= 1000)
    } else if (effectiveFilters.priceRange === 'under30') {
      list = list.filter((g) => g.is_free || (g.price_overview?.final ?? 999999) <= 3000)
    }

    // Release Year Filter
    if (effectiveFilters.releaseYear && effectiveFilters.releaseYear !== 'all') {
      list = list.filter((g) => {
        const y = parseYear(g.release_date.date)
        if (!y) return false
        if (effectiveFilters.releaseYear === '2022+') return y >= 2022
        if (effectiveFilters.releaseYear === '2018-2021') return y >= 2018 && y <= 2021
        return y < 2018
      })
    }

    // Storage Size Filter
    if (effectiveFilters.maxStorage && effectiveFilters.maxStorage !== 'all') {
      const cap = Number(effectiveFilters.maxStorage)
      list = list.filter((g) => {
        const gb = parseStorageGb(g.pc_requirements?.minimum)
        return gb !== null && gb <= cap
      })
    }

    if (effectiveFilters.onSaleOnly) {
      list = list.filter((g) => !g.is_free && (g.price_overview?.discount_percent ?? 0) > 0)
    }

    if (effectiveFilters.runsOnMyPc) {
      list = list.filter((g) => checkGameCompatibility(g, pcSpecs).status !== 'low')
    }

    return sortGames(list, effectiveFilters.sort)
  }, [q, effectiveFilters, catalog, pcSpecs])

  const handleRandomPick = () => {
    const pool = allGames.length > 0 ? allGames : STEAM_FEATURED_GAMES
    const pick = pool[Math.floor(Math.random() * pool.length)]
    navigate(`/games/${pick.steam_appid}`)
  }

  const totalPages = Math.max(1, Math.ceil(allGames.length / itemsPerPage))
  const safePage = Math.min(page, totalPages)

  const games = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage
    const end = Math.min(start + itemsPerPage, allGames.length)
    return allGames.slice(start, end)
  }, [allGames, safePage, itemsPerPage])

  const containerClass =
    cardView === 'list'
      ? 'flex flex-col gap-2.5'
      : cardView === 'compact'
        ? 'grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'
        : 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'

  const renderMiniRow = (title: string, icon: React.ReactNode, items: SteamGame[]) => {
    if (!items.length) return null
    return (
      <section className="space-y-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          {icon} {title}
        </h2>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {items.map((g) => (
            <Link
              key={g.steam_appid}
              to={`/games/${g.steam_appid}`}
              className="group flex items-center gap-2.5 overflow-hidden rounded-lg border border-white/5 bg-steam-dark p-2 transition hover:border-steam-blue/50 hover:bg-steam-card"
            >
              <img
                src={g.header_image}
                alt={g.name}
                loading="lazy"
                className="h-12 w-20 shrink-0 rounded object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white group-hover:text-steam-blue">
                  {g.name}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-steam-blue">
                  {g.is_free
                    ? t.freeLabel
                    : g.price_overview
                      ? formatUsdCents(g.price_overview.final, currency)
                      : ''}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5">
      {!q && !focusMode && (
        <>
          <HeroSlider games={featuredSlides} />

          {hotDeals.length > 0 && (
            <section className="space-y-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <Flame className="h-4 w-4 text-amber-400" />
                {t.hotDeals}
              </h2>
              <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
                {hotDeals.map((g) => (
                  <Link
                    key={g.steam_appid}
                    to={`/games/${g.steam_appid}`}
                    className="group flex items-center gap-2.5 overflow-hidden rounded-lg border border-white/5 bg-steam-dark p-2 transition hover:border-steam-blue/50 hover:bg-steam-card"
                  >
                    <img
                      src={g.header_image}
                      alt={g.name}
                      loading="lazy"
                      className="h-12 w-20 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white group-hover:text-steam-blue">
                        {g.name}
                      </p>
                      {g.price_overview && (
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="rounded bg-steam-discount px-1.5 py-0.5 text-[10px] font-bold text-steam-discountText">
                            -{g.price_overview.discount_percent}%
                          </span>
                          <span className="text-xs font-bold text-white">
                            {formatUsdCents(g.price_overview.final, currency)}
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Curated Homepage Sections */}
          {renderMiniRow(t.topRated, <Star className="h-4 w-4 fill-current text-steam-blue" />, topRatedGames)}
          {renderMiniRow(t.bestUnder10, <Tag className="h-4 w-4 text-emerald-400" />, under10Games)}
          {renderMiniRow(t.lightPcGames, <HardDrive className="h-4 w-4 text-purple-400" />, lightGames)}
        </>
      )}

      <FiltersBar
        filters={effectiveFilters}
        onChange={setFilters}
        onRandomPick={handleRandomPick}
      />

      {/* Dynamic Results Counter */}
      <div className="flex items-center justify-between px-1 text-xs text-white/55">
        <span className="flex items-center gap-1.5 font-semibold">
          <Sparkles className="h-3.5 w-3.5 text-steam-blue" />
          {t.resultsCount(allGames.length)}
        </span>
        <span>{t.titlesCount(allGames.length, STEAM_FEATURED_GAMES.length)}</span>
      </div>

      {games.length > 0 ? (
        <>
          <div className={containerClass}>
            {games.map((g) => (
              <GameCard
                key={g.steam_appid}
                game={g}
                view={cardView}
                onQuickPreview={setPreviewGame}
              />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => setPage(1)}
                className="rounded-lg border border-white/10 px-2.5 py-2 text-xs text-white/70 transition hover:bg-steam-accent/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                disabled={safePage <= 1}
                aria-label="First page"
              >
                «
              </button>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 transition hover:bg-steam-accent/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                disabled={safePage <= 1}
              >
                ← {t.previous}
              </button>
              <span className="px-1 text-xs text-white/50">{t.pageOf(safePage, totalPages)}</span>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const num = Math.floor(Number(jumpInput))
                  if (Number.isFinite(num) && num >= 1) {
                    setPage(Math.min(totalPages, num))
                    setJumpInput('')
                  }
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={jumpInput}
                  onChange={(e) => setJumpInput(e.target.value)}
                  placeholder="#"
                  aria-label="Jump to page"
                  className="w-16 rounded-lg border border-white/10 bg-steam-dark px-2 py-1.5 text-center text-xs text-white placeholder-white/30 outline-none focus:border-steam-blue"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-white/10 px-2 py-1.5 text-xs text-white/70 transition hover:border-steam-blue/50 hover:text-white"
                >
                  Go
                </button>
              </form>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg bg-steam-accent px-3 py-2 text-xs font-semibold text-white transition hover:bg-steam-blue disabled:cursor-not-allowed disabled:opacity-40"
                disabled={safePage >= totalPages}
              >
                {t.next} →
              </button>
              <button
                onClick={() => setPage(totalPages)}
                className="rounded-lg border border-white/10 px-2.5 py-2 text-xs text-white/70 transition hover:bg-steam-accent/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                disabled={safePage >= totalPages}
                aria-label="Last page"
              >
                »
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <SearchX className="h-10 w-10 text-white/20" />
          <p className="text-sm text-white/40">{t.noGamesFound}</p>
        </div>
      )}

      <QuickPreviewModal game={previewGame} onClose={() => setPreviewGame(null)} />
    </div>
  )
}