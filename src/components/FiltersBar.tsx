import type { SearchFilters } from '../types/steam'
import { availableGenres } from '../lib/steamApi'
import { useCatalog } from '../store/useCatalog'

const PLATFORMS = [
  { value: 'windows', label: 'Windows' },
  { value: 'mac', label: 'macOS' },
  { value: 'linux', label: 'Linux' },
  { value: 'free', label: 'Free to Play' },
] as const

const SORTS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'release', label: 'Newest' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
] as const

const PRICES = [
  { value: 'all', label: 'Any Price' },
  { value: 'free', label: 'Free' },
  { value: 'under10', label: 'Under $10' },
  { value: 'under30', label: 'Under $30' },
] as const

export default function FiltersBar({
  filters,
  onChange,
  totalMatches,
}: {
  filters: SearchFilters
  onChange: (f: SearchFilters) => void
  totalMatches: number
}) {
  const games = useCatalog((s) => s.games)
  const genres = availableGenres(games)
  const hasFilters = Boolean(
    filters.genre || filters.platform || filters.sort || (filters.price && filters.price !== 'all') || filters.onSaleOnly,
  )

  const selectClass =
    'rounded-md border border-white/10 bg-steam-dark px-2.5 py-1.5 text-xs text-white/80 outline-none focus:border-steam-blue/50'

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/5 bg-steam-dark/70 p-3">
      <select
        value={filters.genre ?? ''}
        onChange={(e) => onChange({ ...filters, genre: e.target.value || undefined })}
        className={selectClass}
      >
        <option value="">All Genres</option>
        {genres.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>

      <select
        value={filters.platform ?? ''}
        onChange={(e) =>
          onChange({
            ...filters,
            platform: (e.target.value || undefined) as SearchFilters['platform'],
          })
        }
        className={selectClass}
      >
        <option value="">All Platforms</option>
        {PLATFORMS.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>

      <select
        value={filters.price ?? 'all'}
        onChange={(e) =>
          onChange({
            ...filters,
            price: e.target.value as SearchFilters['price'],
          })
        }
        className={selectClass}
      >
        {PRICES.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => onChange({ ...filters, onSaleOnly: !filters.onSaleOnly })}
        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
          filters.onSaleOnly
            ? 'border-steam-discountText/60 bg-steam-discount/60 text-steam-discountText'
            : 'border-white/10 bg-steam-dark text-white/70 hover:text-white'
        }`}
      >
        On Sale
      </button>

      <select
        value={filters.sort ?? ''}
        onChange={(e) =>
          onChange({ ...filters, sort: (e.target.value || undefined) as SearchFilters['sort'] })
        }
        className={selectClass}
      >
        <option value="">Sort: Popular</option>
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          type="button"
          onClick={() => onChange({})}
          className="rounded-md px-2.5 py-1.5 text-xs text-white/50 transition hover:text-white"
        >
          Clear
        </button>
      )}

      <span className="ml-auto text-xs font-medium text-white/45">
        {totalMatches.toLocaleString()} game{totalMatches === 1 ? '' : 's'}
      </span>
    </div>
  )
}
