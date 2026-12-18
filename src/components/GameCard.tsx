import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { SteamGame } from '../types/steam'
import { Star, Heart } from 'lucide-react'
import { formatPrice, useSettings } from '../store/useSettings'

export default function GameCard({ game }: { game: SteamGame }) {
  const [imgError, setImgError] = useState(false)
  const currency = useSettings((s) => s.site.currency)
  const wishlist = useSettings((s) => s.wishlist)
  const toggleWishlist = useSettings((s) => s.toggleWishlist)
  const showMetacritic = useSettings((s) => s.display.showMetacritic)

  const liked = wishlist.includes(game.steam_appid)
  const p = game.price_overview

  return (
    <Link
      to={`/games/${game.steam_appid}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#1c1c1f] transition duration-200 hover:border-white/25 hover:bg-[#232327]"
    >
      {/* Wide 16:9 Cover */}
      <div className="relative aspect-[16/9] overflow-hidden bg-[#111113]">
        {!imgError ? (
          <img
            src={game.header_image}
            alt={game.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#18181b] p-4 text-center text-sm font-bold text-white/25">
            {game.name}
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1c1c1f] via-[#1c1c1f]/60 to-transparent" />

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleWishlist(game.steam_appid)
          }}
          aria-label={liked ? 'Remove from wishlist' : 'Save game'}
          className={`absolute right-2.5 top-2.5 rounded-full p-1.5 backdrop-blur-md transition ${
            liked
              ? 'bg-rose-500 text-white opacity-100'
              : 'bg-black/55 text-white/70 opacity-0 hover:bg-black/80 hover:text-white group-hover:opacity-100'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
        </button>

        {p && p.discount_percent > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-bold text-[#09150d]">
            -{p.discount_percent}%
          </span>
        )}
      </div>

      {/* Hydra-style bottom info bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 pb-3 pt-1.5">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[13px] font-semibold text-white/95" title={game.name}>
            {game.name}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-white/40">
            {game.developers[0] || game.publishers[0] || `AppID ${game.steam_appid}`}
            {showMetacritic && game.metacritic ? ` · ★ ${game.metacritic.score}` : ''}
          </p>
        </div>

        <div className="shrink-0 text-right">
          {game.is_free ? (
            <span className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-emerald-400">
              Free
            </span>
          ) : p ? (
            <span className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-white/85">
              {formatPrice(p.final, currency)}
            </span>
          ) : showMetacritic && game.metacritic ? (
            <span className="inline-flex items-center gap-0.5 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[11px] text-white/70">
              <Star className="h-3 w-3 fill-current" />
              {game.metacritic.score}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
