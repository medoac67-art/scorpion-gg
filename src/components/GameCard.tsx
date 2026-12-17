import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { SteamGame } from '../types/steam'
import { Star, ThumbsUp, Heart } from 'lucide-react'
import { formatPrice, useSettings } from '../store/useSettings'

export default function GameCard({ game }: { game: SteamGame }) {
  const [imgError, setImgError] = useState(false)
  const currency = useSettings((s) => s.site.currency)
  const wishlist = useSettings((s) => s.wishlist)
  const toggleWishlist = useSettings((s) => s.toggleWishlist)
  const showMetacritic = useSettings((s) => s.display.showMetacritic)
  const showRecommendations = useSettings((s) => s.display.showRecommendations)

  const liked = wishlist.includes(game.steam_appid)
  const p = game.price_overview

  return (
    <Link
      to={`/games/${game.steam_appid}`}
      className="group relative flex flex-col overflow-hidden rounded-lg border border-black/40 bg-steam-card transition-all duration-200 hover:border-steam-blue/50 hover:bg-steam-cardHover"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-steam-dark">
        {!imgError ? (
          <img
            src={game.header_image}
            alt={game.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-steam-card to-steam-dark p-3 text-center text-sm font-bold text-white/30">
            {game.name}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleWishlist(game.steam_appid)
          }}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-2 top-2 rounded-full p-1.5 backdrop-blur transition ${
            liked
              ? 'bg-rose-500/90 text-white'
              : 'bg-black/50 text-white/60 hover:bg-black/80 hover:text-white'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
        </button>

        {game.release_date.coming_soon && (
          <span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-steam-blue">
            Coming Soon
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="truncate text-sm font-semibold text-white" title={game.name}>
          {game.name}
        </h3>
        <p className="truncate text-xs text-white/45">
          {game.publishers[0] || game.developers[0] || `AppID ${game.steam_appid}`}
        </p>

        {game.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {game.genres.slice(0, 3).map((g) => (
              <span key={g.id} className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/50">
                {g.description}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-xs text-white/50">
            {showMetacritic && game.metacritic && (
              <span className="flex items-center gap-0.5 text-steam-blue">
                <Star className="h-3 w-3 fill-current" />
                {game.metacritic.score}
              </span>
            )}
            {showRecommendations && game.recommendations && (
              <span className="flex items-center gap-0.5">
                <ThumbsUp className="h-3 w-3" />
                {game.recommendations.total.toLocaleString()}
              </span>
            )}
          </div>

          {game.is_free ? (
            <span className="rounded bg-steam-discount px-1.5 py-0.5 text-xs font-bold text-steam-discountText">
              Free
            </span>
          ) : p ? (
            <div className="flex items-center gap-1">
              {p.discount_percent > 0 && (
                <span className="rounded bg-steam-discount px-1.5 py-0.5 text-[10px] font-bold text-steam-discountText">
                  -{p.discount_percent}%
                </span>
              )}
              <span className="text-xs font-semibold text-white">
                {formatPrice(p.final, currency)}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
