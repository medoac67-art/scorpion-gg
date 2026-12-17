import type { PriceRange, ReleaseYearFilter, SearchFilters, StorageFilter } from '../types/steam'
import { availableGenres } from '../lib/steamApi'
import { isRtlLang, useT } from '../lib/i18n'
import { useSettings } from '../store/useSettings'
import { Cpu, Dices, HardDrive, Laptop, Tag, Terminal } from 'lucide-react'

export default function FiltersBar({
  filters,
  onChange,
  onRandomPick,
}: {
  filters: SearchFilters
  onChange: (f: SearchFilters) => void
  onRandomPick?: () => void
}) {
  const genres = availableGenres()
  const lang = useSettings((s) => s.site.language)
  const isRtl = isRtlLang(lang)
  const t = useT(lang)

  const selectedGenres = filters.genres ?? []

  const toggleGenreTag = (g: string) => {
    const exists = selectedGenres.includes(g)
    const next = exists ? selectedGenres.filter((x) => x !== g) : [...selectedGenres, g]
    onChange({ ...filters, genres: next, genre: undefined })
  }

  const togglePlatformChip = (p: 'mac' | 'linux') => {
    onChange({ ...filters, platform: filters.platform === p ? 'all' : p })
  }

  const hasFilters = Boolean(
    selectedGenres.length > 0 ||
      filters.genre ||
      (filters.platform && filters.platform !== 'all') ||
      filters.sort ||
      (filters.priceRange && filters.priceRange !== 'all') ||
      (filters.releaseYear && filters.releaseYear !== 'all') ||
      (filters.maxStorage && filters.maxStorage !== 'all') ||
      filters.onSaleOnly ||
      filters.runsOnMyPc,
  )

  const selectClass =
    'rounded-md border border-white/10 bg-steam-dark px-2.5 py-1.5 text-xs text-white/80 outline-none focus:border-steam-blue/50'

  const chipClass = (active: boolean) =>
    `flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
      active
        ? 'border-steam-blue bg-steam-accent/20 text-steam-blue'
        : 'border-white/10 bg-steam-dark text-white/70 hover:border-white/30 hover:text-white'
    }`

  return (
    <div className="space-y-2.5 rounded-xl border border-white/5 bg-steam-dark/60 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Platform"
          value={filters.platform ?? 'all'}
          onChange={(e) =>
            onChange({ ...filters, platform: (e.target.value || 'all') as SearchFilters['platform'] })
          }
          className={selectClass}
        >
          <option value="all">{t.allPlatforms}</option>
          <option value="windows">Windows</option>
          <option value="mac">macOS</option>
          <option value="linux">Linux</option>
          <option value="free">{t.freeToPlay}</option>
        </select>

        {/* Quick Mac / Linux Icon Buttons */}
        <button
          type="button"
          onClick={() => togglePlatformChip('mac')}
          title="Filter macOS games"
          aria-label="Filter macOS games"
          className={chipClass(filters.platform === 'mac')}
        >
          <Laptop className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">macOS</span>
        </button>
        <button
          type="button"
          onClick={() => togglePlatformChip('linux')}
          title="Filter Linux games"
          aria-label="Filter Linux games"
          className={chipClass(filters.platform === 'linux')}
        >
          <Terminal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Linux</span>
        </button>

        <select
          aria-label="Price range"
          value={filters.priceRange ?? 'all'}
          onChange={(e) => onChange({ ...filters, priceRange: e.target.value as PriceRange })}
          className={selectClass}
        >
          <option value="all">{isRtl ? 'كل الأسعار' : 'Any Price'}</option>
          <option value="free">{isRtl ? 'مجانية' : 'Free Only'}</option>
          <option value="under10">{isRtl ? 'أقل من $10' : 'Under $10'}</option>
          <option value="under30">{isRtl ? 'أقل من $30' : 'Under $30'}</option>
        </select>

        <select
          aria-label="Release year"
          value={filters.releaseYear ?? 'all'}
          onChange={(e) => onChange({ ...filters, releaseYear: e.target.value as ReleaseYearFilter })}
          className={selectClass}
        >
          <option value="all">{isRtl ? 'كل السنوات' : 'All Years'}</option>
          <option value="2022+">2022+</option>
          <option value="2018-2021">2018–2021</option>
          <option value="classic">{isRtl ? 'كلاسيكيات (<2018)' : 'Classic (<2018)'}</option>
        </select>

        <select
          aria-label="Storage size"
          value={filters.maxStorage ?? 'all'}
          onChange={(e) => onChange({ ...filters, maxStorage: e.target.value as StorageFilter })}
          className={selectClass}
        >
          <option value="all">{isRtl ? 'أي مساحة' : 'Any Storage'}</option>
          <option value="10">≤ 10 GB</option>
          <option value="30">≤ 30 GB</option>
          <option value="60">≤ 60 GB</option>
        </select>

        <select
          aria-label="Sort"
          value={filters.sort ?? ''}
          onChange={(e) =>
            onChange({ ...filters, sort: (e.target.value || undefined) as SearchFilters['sort'] })
          }
          className={selectClass}
        >
          <option value="popular">{t.sortPopular}</option>
          <option value="rating">{t.sortRating}</option>
          <option value="release">{t.sortRelease}</option>
          <option value="name">{t.sortName}</option>
        </select>

        <button
          type="button"
          onClick={() => onChange({ ...filters, onSaleOnly: !filters.onSaleOnly })}
          className={chipClass(Boolean(filters.onSaleOnly))}
        >
          <Tag className="h-3.5 w-3.5" />
          {isRtl ? 'التخفيضات' : 'On Sale'}
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...filters, runsOnMyPc: !filters.runsOnMyPc })}
          className={chipClass(Boolean(filters.runsOnMyPc))}
        >
          <Cpu className="h-3.5 w-3.5" />
          {isRtl ? 'تخدم فجهازي' : 'Runs on My PC'}
        </button>

        {onRandomPick && (
          <button
            type="button"
            onClick={onRandomPick}
            className="flex items-center gap-1 rounded-md border border-white/10 bg-steam-accent/15 px-2.5 py-1.5 text-xs font-semibold text-steam-blue transition hover:bg-steam-accent hover:text-white"
          >
            <Dices className="h-3.5 w-3.5" />
            {isRtl ? 'اقترح لعبة' : 'Random'}
          </button>
        )}

        {hasFilters && (
          <button
            type="button"
            onClick={() => onChange({})}
            className="rounded-md px-2.5 py-1.5 text-xs text-white/50 transition hover:text-white"
          >
            {isRtl ? 'مسح الكل' : 'Clear'}
          </button>
        )}
      </div>

      {/* Multi-Tag Genre Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="flex items-center gap-1 text-[11px] font-medium text-white/40">
          <HardDrive className="h-3 w-3" /> {isRtl ? 'الوسوم:' : 'Tags:'}
        </span>
        {genres.map((g) => {
          const active = selectedGenres.includes(g)
          return (
            <button
              key={g}
              type="button"
              onClick={() => toggleGenreTag(g)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                active
                  ? 'bg-steam-accent text-white'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              {g}
            </button>
          )
        })}
      </div>
    </div>
  )
}
