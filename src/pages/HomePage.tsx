import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSettings } from '../store/useSettings'
import { useCatalog } from '../store/useCatalog'
import { expandSearchAliases, searchSteamLive } from '../lib/steamApi'
import type { SearchFilters, SteamGame } from '../types/steam'
import GameCard from '../components/GameCard'
import FiltersBar from '../components/FiltersBar'
import {
  SearchX,
  RefreshCw,
  Pause,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Dice5,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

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
    case 'price_asc':
      return arr.sort((a, b) => (a.is_free ? 0 : a.price_overview?.final ?? 999999) - (b.is_free ? 0 : b.price_overview?.final ?? 999999))
    case 'price_desc':
      return arr.sort((a, b) => (b.price_overview?.final ?? 0) - (a.price_overview?.final ?? 0))
    default:
      return arr.sort(
        (a, b) => (b.recommendations?.total ?? 0) - (a.recommendations?.total ?? 0),
      )
  }
}

function filterGames(games: SteamGame[], f: SearchFilters): SteamGame[] {
  let out = games
  if (f.genre) out = out.filter((g) => g.genres.some((x) => x.description === f.genre))
  if (f.platform === 'windows') out = out.filter((g) => g.platforms.windows)
  if (f.platform === 'mac') out = out.filter((g) => g.platforms.mac)
  if (f.platform === 'linux') out = out.filter((g) => g.platforms.linux)
  if (f.platform === 'free') out = out.filter((g) => g.is_free)
  if (f.price === 'free') out = out.filter((g) => g.is_free)
  if (f.price === 'under10') {
    out = out.filter((g) => !g.is_free && g.price_overview && g.price_overview.final < 1000)
  }
  if (f.price === 'under30') {
    out = out.filter((g) => !g.is_free && g.price_overview && g.price_overview.final < 3000)
  }
  if (f.onSaleOnly) {
    out = out.filter((g) => Boolean(g.price_overview && g.price_overview.discount_percent > 0))
  }
  return out
}

function buildPageWindow(current: number, total: number): (number | 'dots')[] {
  if (total <= 9) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set<number>([1, 2, total - 1, total, current - 1, current, current + 1])
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b)
  const out: (number | 'dots')[] = []
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) out.push('dots')
    out.push(sorted[i])
  }
  return out
}

export default function HomePage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const q = params.get('q')?.trim() || ''
  const [filters, setFilters] = useState<SearchFilters>({})
  const [page, setPage] = useState(1)
  const [jumpValue, setJumpValue] = useState('')

  const itemsPerPage = useSettings((s) => s.catalog.itemsPerPage) || 96
  const showFreeGames = useSettings((s) => s.catalog.showFreeGames)
  const showComingSoon = useSettings((s) => s.catalog.showComingSoon)
  const minMetacritic = useSettings((s) => s.catalog.minMetacritic)

  const catalog = useCatalog((s) => s.games)
  const hydrating = useCatalog((s) => s.hydrating)
  const progressText = useCatalog((s) => s.progressText)
  const syncFullCatalog = useCatalog((s) => s.syncFullCatalog)
  const stopSync = useCatalog((s) => s.stopSync)
  const mergeGames = useCatalog((s) => s.mergeGames)
  const error = useCatalog((s) => s.error)

  // If user searches directly via ?q=, also augment catalog with live Steam results
  useEffect(() => {
    if (!q || q.length < 2) return
    let cancelled = false
    const variants = expandSearchAliases(q)
    Promise.all(variants.slice(0, 2).map((v) => searchSteamLive(v))).then((batches) => {
      if (cancelled) return
      const flat = batches.flat()
      if (flat.length > 0) mergeGames(flat)
    })
    return () => {
      cancelled = true
    }
  }, [q, mergeGames])

  // Reset to page 1 when search/filter/itemsPerPage changes
  useEffect(() => {
    setPage(1)
  }, [q, filters, itemsPerPage])

  const allGames = useMemo(() => {
    let list = catalog
    if (!showFreeGames) list = list.filter((g) => !g.is_free)
    if (!showComingSoon) list = list.filter((g) => !g.release_date.coming_soon)
    if (minMetacritic > 0) {
      list = list.filter((g) => (g.metacritic?.score ?? 100) >= minMetacritic)
    }

    if (q) {
      const variants = expandSearchAliases(q)
      list = list.filter((g) => {
        const name = g.name.toLowerCase()
        return (
          variants.some((v) => name.includes(v)) ||
          g.genres.some((gn) => gn.description.toLowerCase().includes(q.toLowerCase())) ||
          g.developers.some((d) => d.toLowerCase().includes(q.toLowerCase())) ||
          g.publishers.some((p) => p.toLowerCase().includes(q.toLowerCase()))
        )
      })
    }

    list = filterGames(list, filters)
    return sortGames(list, filters.sort)
  }, [catalog, q, filters, showFreeGames, showComingSoon, minMetacritic])

  const totalPages = Math.max(1, Math.ceil(allGames.length / itemsPerPage))
  const safePage = Math.min(page, totalPages)

  const pageGames = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage
    return allGames.slice(start, start + itemsPerPage)
  }, [allGames, safePage, itemsPerPage])

  const pageButtons = useMemo(() => buildPageWindow(safePage, totalPages), [safePage, totalPages])

  const goPage = (target: number) => {
    const clamped = Math.min(totalPages, Math.max(1, target))
    setPage(clamped)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pickRandom = () => {
    if (allGames.length === 0) return
    const pick = allGames[Math.floor(Math.random() * allGames.length)]
    navigate(`/games/${pick.steam_appid}`)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-5">
      {/* Hero / Full Catalog Status */}
      <div className="overflow-hidden rounded-xl border border-black/30 bg-gradient-to-r from-steam-card via-steam-dark to-steam-bg">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-steam-blue">
              Scorpion GG v6 · Full Steam Catalog
            </p>
            <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
              {q ? `Search results for “${q}”` : 'Browse Every Game on Steam'}
            </h1>
            <p className="mt-1 text-xs text-white/55 sm:text-sm">
              {catalog.length.toLocaleString()} games indexed · {totalPages.toLocaleString()} page
              {totalPages === 1 ? '' : 's'} ({itemsPerPage} per page)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {q && (
              <button
                type="button"
                onClick={() => setParams({})}
                className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Clear search
              </button>
            )}
            <button
              type="button"
              onClick={pickRandom}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <Dice5 className="h-4 w-4 text-steam-blue" />
              Random game
            </button>
            {hydrating ? (
              <button
                type="button"
                onClick={stopSync}
                className="flex items-center gap-1.5 rounded-lg bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
              >
                <Pause className="h-3.5 w-3.5" />
                Pause sync
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void syncFullCatalog(true)}
                className="flex items-center gap-1.5 rounded-lg bg-steam-accent px-3 py-2 text-xs font-semibold text-white transition hover:bg-steam-blue"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sync full Steam API
              </button>
            )}
          </div>
        </div>

        {(hydrating || error) && (
          <div
            className={`border-t px-5 py-2 text-xs ${
              error
                ? 'border-amber-500/20 bg-amber-500/10 text-amber-200'
                : 'border-white/5 bg-black/20 text-steam-blue'
            }`}
          >
            {error || progressText || 'Syncing full Steam catalog…'}
          </div>
        )}
      </div>

      <FiltersBar filters={filters} onChange={setFilters} totalMatches={allGames.length} />

      {pageGames.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {pageGames.map((g) => (
              <GameCard key={g.steam_appid} game={g} />
            ))}
          </div>

          {/* Full Multi-Page Pagination */}
          <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-white/5 bg-steam-dark/70 p-4">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => goPage(1)}
                disabled={safePage === 1}
                className="rounded-lg border border-white/10 p-2 text-white/70 transition hover:bg-white/10 disabled:opacity-30"
                title="First page"
              >
                <ChevronsLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goPage(safePage - 1)}
                disabled={safePage === 1}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              {pageButtons.map((b, idx) =>
                b === 'dots' ? (
                  <span key={`dots-${idx}`} className="px-2 text-xs text-white/30">
                    …
                  </span>
                ) : (
                  <button
                    key={b}
                    type="button"
                    onClick={() => goPage(b)}
                    className={`min-w-[36px] rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                      b === safePage
                        ? 'bg-steam-accent text-white shadow'
                        : 'border border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {b.toLocaleString()}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() => goPage(safePage + 1)}
                disabled={safePage === totalPages}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 transition hover:bg-white/10 disabled:opacity-30"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => goPage(totalPages)}
                disabled={safePage === totalPages}
                className="rounded-lg border border-white/10 p-2 text-white/70 transition hover:bg-white/10 disabled:opacity-30"
                title="Last page"
              >
                <ChevronsRight className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                const num = Number(jumpValue)
                if (Number.isFinite(num) && num >= 1) {
                  goPage(Math.floor(num))
                  setJumpValue('')
                }
              }}
              className="flex flex-wrap items-center justify-center gap-2 text-xs text-white/50"
            >
              <span>
                Page <strong className="text-white">{safePage.toLocaleString()}</strong> of{' '}
                <strong className="text-white">{totalPages.toLocaleString()}</strong>
              </span>
              <span className="text-white/20">·</span>
              <input
                type="number"
                min={1}
                max={totalPages}
                value={jumpValue}
                onChange={(e) => setJumpValue(e.target.value)}
                placeholder="Jump to #"
                className="w-24 rounded-md border border-white/10 bg-steam-bg px-2 py-1 text-xs text-white outline-none focus:border-steam-blue/60"
              />
              <button
                type="submit"
                className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
              >
                Go
              </button>
            </form>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <SearchX className="h-10 w-10 text-white/20" />
          <p className="text-sm text-white/40">No games found. Try clearing filters or syncing the full catalog.</p>
        </div>
      )}
    </div>
  )
}