import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSettings } from '../store/useSettings'
import { useCatalog } from '../store/useCatalog'
import { expandSearchAliases } from '../lib/steamApi'
import { searchRemoteCatalogue } from '../lib/catalogApi'
import type { SearchFilters, SteamGame } from '../types/steam'
import GameCard from '../components/GameCard'
import FiltersBar from '../components/FiltersBar'
import {
  SearchX,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  LoaderCircle,
} from 'lucide-react'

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

export default function CataloguePage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q')?.trim() || ''
  const [filters, setFilters] = useState<SearchFilters>({})
  const [page, setPage] = useState(1)
  const [jumpValue, setJumpValue] = useState('')

  const itemsPerPage = useSettings((s) => s.catalog.itemsPerPage) || 96
  const catalog = useCatalog((s) => s.games)
  const mergeGames = useCatalog((s) => s.mergeGames)

  const [remoteItems, setRemoteItems] = useState<SteamGame[] | null>(null)
  const [remoteTotal, setRemoteTotal] = useState<number>(0)
  const [loading, setLoading] = useState(false)
  const [usingFallback, setUsingFallback] = useState(false)

  useEffect(() => {
    setPage(1)
  }, [q, filters.genre, filters.sort, itemsPerPage])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setUsingFallback(false)

    const sortBy =
      filters.sort === 'rating'
        ? 'rating'
        : filters.sort === 'release'
          ? 'releaseDate'
          : 'popularity'

    const take = Math.min(288, Math.max(12, itemsPerPage))
    const skip = (page - 1) * take

    searchRemoteCatalogue({
      title: q,
      genres: filters.genre ? [filters.genre] : [],
      sortBy,
      sortOrder: 'desc',
      take,
      skip,
    })
      .then((res) => {
        if (cancelled) return
        setRemoteItems(res.items)
        setRemoteTotal(res.totalCount)
        if (res.items.length > 0) mergeGames(res.items)
      })
      .catch(() => {
        if (cancelled) return
        setUsingFallback(true)
        setRemoteItems(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [q, filters.genre, filters.sort, page, itemsPerPage, mergeGames])

  // Local fallback if live backend is unreachable
  const localFiltered = useMemo(() => {
    let list = catalog
    if (q) {
      const variants = expandSearchAliases(q)
      list = list.filter((g) => {
        const name = g.name.toLowerCase()
        return (
          variants.some((v) => name.includes(v)) ||
          g.genres.some((gn) => gn.description.toLowerCase().includes(q.toLowerCase())) ||
          g.developers.some((d) => d.toLowerCase().includes(q.toLowerCase()))
        )
      })
    }
    if (filters.genre) {
      list = list.filter((g) => g.genres.some((x) => x.description === filters.genre))
    }
    if (filters.platform === 'windows') list = list.filter((g) => g.platforms.windows)
    if (filters.platform === 'mac') list = list.filter((g) => g.platforms.mac)
    if (filters.platform === 'linux') list = list.filter((g) => g.platforms.linux)
    if (filters.platform === 'free') list = list.filter((g) => g.is_free)
    if (filters.price === 'free') list = list.filter((g) => g.is_free)
    if (filters.price === 'under10') {
      list = list.filter((g) => !g.is_free && g.price_overview && g.price_overview.final < 1000)
    }
    if (filters.price === 'under30') {
      list = list.filter((g) => !g.is_free && g.price_overview && g.price_overview.final < 3000)
    }
    if (filters.onSaleOnly) {
      list = list.filter((g) => Boolean(g.price_overview && g.price_overview.discount_percent > 0))
    }
    return list
  }, [catalog, q, filters])

  const useLive = remoteItems !== null && !usingFallback
  const totalCount = useLive ? remoteTotal : localFiltered.length
  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage))
  const safePage = Math.min(page, totalPages)
  const pageGames = useLive
    ? remoteItems
    : localFiltered.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage)
  const pageButtons = useMemo(() => buildPageWindow(safePage, totalPages), [safePage, totalPages])

  const goPage = (target: number) => {
    setPage(Math.min(totalPages, Math.max(1, target)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-4 px-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#f0f1f7]">
            {q ? `Results for “${q}”` : 'Catalogue'}
          </h2>
          <p className="text-xs text-[#8e919b]">
            {totalCount.toLocaleString()} titles · {totalPages.toLocaleString()} page
            {totalPages === 1 ? '' : 's'} ({itemsPerPage} per page)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {q && (
            <button
              type="button"
              onClick={() => setParams({})}
              className="rounded-lg border border-white/10 bg-[#18181b] px-3 py-1.5 text-xs font-medium text-[#d0d1d7] hover:bg-white/10"
            >
              Clear search
            </button>
          )}
          <button
            type="button"
            onClick={() => setPage((p) => p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#18181b] px-3 py-1.5 text-xs font-medium text-[#d0d1d7] hover:bg-white/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <FiltersBar filters={filters} onChange={setFilters} totalMatches={totalCount} />

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-24 text-sm text-[#8e919b]">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#f0f1f7]" />
          Loading page {safePage.toLocaleString()}…
        </div>
      ) : pageGames.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pageGames.map((g) => (
              <GameCard key={g.steam_appid} game={g} />
            ))}
          </div>

          <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-white/[0.08] bg-[#18181b] p-4">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => goPage(1)}
                disabled={safePage === 1}
                className="rounded-lg border border-white/10 p-2 text-[#d0d1d7] transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronsLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goPage(safePage - 1)}
                disabled={safePage === 1}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-[#d0d1d7] transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              {pageButtons.map((b, idx) =>
                b === 'dots' ? (
                  <span key={`dots-${idx}`} className="px-2 text-xs text-[#8e919b]">
                    …
                  </span>
                ) : (
                  <button
                    key={b}
                    type="button"
                    onClick={() => goPage(b)}
                    className={`min-w-[36px] rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                      b === safePage
                        ? 'bg-white text-[#0d0d0d]'
                        : 'border border-white/10 text-[#d0d1d7] hover:bg-white/10 hover:text-[#f0f1f7]'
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
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-[#d0d1d7] transition hover:bg-white/10 disabled:opacity-30"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => goPage(totalPages)}
                disabled={safePage === totalPages}
                className="rounded-lg border border-white/10 p-2 text-[#d0d1d7] transition hover:bg-white/10 disabled:opacity-30"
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
              className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#8e919b]"
            >
              <span>
                Page <strong className="text-[#f0f1f7]">{safePage.toLocaleString()}</strong> of{' '}
                <strong className="text-[#f0f1f7]">{totalPages.toLocaleString()}</strong>
              </span>
              <input
                type="number"
                min={1}
                max={totalPages}
                value={jumpValue}
                onChange={(e) => setJumpValue(e.target.value)}
                placeholder="Jump #"
                className="w-20 rounded-md border border-white/10 bg-[#0d0d0d] px-2 py-1 text-xs text-[#f0f1f7] outline-none focus:border-white/30"
              />
              <button
                type="submit"
                className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-[#f0f1f7] hover:bg-white/20"
              >
                Go
              </button>
            </form>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-white/[0.08] bg-[#18181b] py-20 text-center">
          <SearchX className="h-10 w-10 text-white/20" />
          <p className="text-sm text-[#8e919b]">No matching games found.</p>
        </div>
      )}
    </div>
  )
}
