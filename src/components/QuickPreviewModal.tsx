import { Link } from 'react-router-dom'
import type { SteamGame } from '../types/steam'
import { useSettings } from '../store/useSettings'
import { useLibrary } from '../store/useLibrary'
import { formatUsdCents } from '../lib/currency'
import { checkGameCompatibility } from '../lib/specCheck'
import { playHeartSound } from '../lib/soundFx'
import { Heart, Star, X } from 'lucide-react'

export default function QuickPreviewModal({
  game,
  onClose,
}: {
  game: SteamGame | null
  onClose: () => void
}) {
  const currency = useSettings((s) => s.site.currency ?? 'USD')
  const wishlist = useLibrary((s) => s.wishlist)
  const toggleWishlist = useLibrary((s) => s.toggleWishlist)
  const pcSpecs = useLibrary((s) => s.pcSpecs)

  if (!game) return null
  const saved = wishlist.includes(game.steam_appid)
  const compat = checkGameCompatibility(game, pcSpecs)

  return (
    <div
      className="no-print fixed inset-0 z-[105] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="page-enter w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-steam-dark shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-48 bg-steam-bg">
          <img
            src={game.header_image}
            alt={game.name}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="absolute right-3 top-3 rounded-full bg-black/60 p-1.5 text-white/80 transition hover:bg-black/80 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">{game.name}</h2>
              <p className="text-xs text-white/45">
                {game.developers[0] || game.publishers[0] || '—'} ·{' '}
                {game.release_date.date || 'TBA'}
              </p>
            </div>
            {game.metacritic && (
              <span className="flex shrink-0 items-center gap-1 rounded bg-steam-accent/15 px-2 py-1 text-xs font-bold text-steam-blue">
                <Star className="h-3.5 w-3.5 fill-current" />
                {game.metacritic.score}
              </span>
            )}
          </div>

          <p className="text-xs leading-relaxed text-white/70">{game.short_description}</p>

          <div className="flex flex-wrap gap-1.5">
            {game.genres.map((g) => (
              <span key={g.id} className="rounded bg-white/5 px-2 py-0.5 text-[11px] text-white/60">
                {g.description}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <div className="text-xs">
              <span className="font-bold text-white">
                {game.is_free
                  ? 'Free to Play'
                  : game.price_overview
                    ? formatUsdCents(game.price_overview.final, currency)
                    : ''}
              </span>
              {compat.minRamGb && (
                <span className="ms-2 text-white/45">· Min {compat.minRamGb} GB RAM</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playHeartSound(!saved)
                  toggleWishlist(game.steam_appid)
                }}
                className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  saved
                    ? 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                    : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/10'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${saved ? 'heart-pop fill-current' : ''}`} />
                {saved ? 'Saved' : 'Save'}
              </button>
              <Link
                to={`/games/${game.steam_appid}`}
                onClick={onClose}
                className="rounded-lg bg-steam-accent px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-steam-blue"
              >
                Full Page →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
