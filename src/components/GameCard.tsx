import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { SteamGame } from '../types/steam'
import { useSettings, type SettingsState } from '../store/useSettings'
import { useLibrary } from '../store/useLibrary'
import { useT } from '../lib/i18n'
import { formatUsdCents, type CurrencyCode } from '../lib/currency'
import { playHeartSound } from '../lib/soundFx'
import { steamCapsuleUrl } from '../lib/steamApi'
import { Eye, Heart, Star, ThumbsUp } from 'lucide-react'

function priceBadge(game: SteamGame, freeLabel: string, currency: CurrencyCode) {
  if (game.is_free) {
    return (
      <span className="rounded bg-steam-discount px-1.5 py-0.5 text-xs font-bold text-steam-discountText">
        {freeLabel}
      </span>
    )
  }
  const p = game.price_overview
  if (p && p.discount_percent > 0) {
    return (
      <div className="flex items-center gap-1">
        <span className="rounded bg-steam-discount px-1.5 py-0.5 text-xs font-bold text-steam-discountText">
          -{p.discount_percent}%
        </span>
        <span className="text-sm font-semibold text-white">{formatUsdCents(p.final, currency)}</span>
      </div>
    )
  }
  if (p) {
    return <span className="text-sm font-semibold text-white">{formatUsdCents(p.final, currency)}</span>
  }
  return null
}

export default function GameCard({
  game,
  view = 'grid',
  onQuickPreview,
}: {
  game: SteamGame
  view?: SettingsState['display']['cardView']
  onQuickPreview?: (game: SteamGame) => void
}) {
  const [imgStage, setImgStage] = useState<0 | 1 | 2>(0)
  const showMetacritic = useSettings((s) => s.display.showMetacritic)
  const showRecommendations = useSettings((s) => s.display.showRecommendations)
  const lang = useSettings((s) => s.site.language)
  const currency = useSettings((s) => s.site.currency ?? 'USD')
  const t = useT(lang)
  const saved = useLibrary((s) => s.wishlist.includes(game.steam_appid))
  const toggleWishlist = useLibrary((s) => s.toggleWishlist)
  const imgSrc = imgStage === 0 ? game.header_image : steamCapsuleUrl(game.steam_appid)
  const showImg = imgStage < 2

  const handleHeart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    playHeartSound(!saved)
    toggleWishlist(game.steam_appid)
  }

  const handlePreview = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onQuickPreview?.(game)
  }

  if (view === 'list') {
    return (
      <Link
        to={`/games/${game.steam_appid}`}
        className="group flex items-center gap-3 overflow-hidden rounded-lg border border-black/40 bg-steam-card p-2 transition-all duration-200 hover:border-steam-blue/50 hover:bg-steam-cardHover"
      >
        <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded bg-steam-dark sm:h-20 sm:w-36">
          {showImg ? (
            <img
              src={imgSrc}
              alt={game.name}
              loading="lazy"
              onError={() => setImgStage((s) => (s === 0 ? 1 : 2))}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-steam-card to-steam-dark p-2 text-center text-xs font-bold text-white/20">
              {game.name}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-white" title={game.name}>
              {game.name}
            </h3>
            {game.release_date.coming_soon && (
              <span className="shrink-0 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-semibold text-steam-blue">
                {t.soonLabel}
              </span>
            )}
          </div>
          <p className="truncate text-xs text-white/50">
            {game.publishers[0] || game.developers[0] || '—'}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {game.genres.slice(0, 3).map((g) => (
              <span key={g.id} className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/50">
                {g.description}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 pr-1">
          <div className="flex flex-col items-end gap-1.5">
            {priceBadge(game, t.freeLabel, currency)}
            <div className="flex items-center gap-2 text-xs text-white/50">
              {showMetacritic && game.metacritic && (
                <span className="flex items-center gap-0.5 text-steam-blue">
                  <Star className="h-3 w-3 fill-current" />
                  {game.metacritic.score}
                </span>
              )}
              {showRecommendations && game.recommendations && (
                <span className="hidden items-center gap-0.5 sm:flex">
                  <ThumbsUp className="h-3 w-3" />
                  {game.recommendations.total.toLocaleString()}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleHeart}
            aria-label={saved ? t.inWishlist : t.addToWishlist}
            className={`rounded-full p-2 transition ${
              saved
                ? 'bg-rose-500/20 text-rose-400'
                : 'bg-black/30 text-white/40 hover:bg-black/50 hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'heart-pop fill-current' : ''}`} />
          </button>
        </div>
      </Link>
    )
  }

  const isCompact = view === 'compact'

  return (
    <Link
      to={`/games/${game.steam_appid}`}
      className="group relative flex flex-col overflow-hidden rounded-lg border border-black/40 bg-steam-card transition-all duration-200 hover:border-steam-blue/50 hover:bg-steam-cardHover"
    >
      {/* Cover */}
      <div className={`relative overflow-hidden bg-steam-dark ${isCompact ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
        {showImg && (
          <img
            src={imgSrc}
            alt={game.name}
            loading="lazy"
            onError={() => setImgStage((s) => (s === 0 ? 1 : 2))}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        {!showImg && (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-steam-card to-steam-dark p-3 text-center text-lg font-bold text-white/20">
            {game.name}
          </div>
        )}
        {game.release_date.coming_soon && (
          <span className="absolute top-2 left-2 rounded bg-black/60 px-2 py-0.5 text-xs font-semibold text-steam-blue">
            {t.comingSoon}
          </span>
        )}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          {onQuickPreview && (
            <button
              type="button"
              onClick={handlePreview}
              aria-label={t.quickPreview}
              title={t.quickPreview}
              className="rounded-full bg-black/50 p-1.5 text-white/80 backdrop-blur-sm transition hover:bg-black/80 hover:text-white"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleHeart}
            aria-label={saved ? t.inWishlist : t.addToWishlist}
            className={`rounded-full p-1.5 backdrop-blur-sm transition ${
              saved
                ? 'bg-rose-500/80 text-white'
                : 'bg-black/50 text-white/70 opacity-90 hover:bg-black/75 hover:text-white'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? 'heart-pop fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className={`flex flex-1 flex-col gap-1.5 ${isCompact ? 'p-2' : 'p-3'}`}>
        <h3 className={`truncate font-semibold text-white ${isCompact ? 'text-xs' : 'text-sm'}`} title={game.name}>
          {game.name}
        </h3>
        {!isCompact && (
          <>
            <p className="flex items-center gap-1.5 text-xs text-white/50">
              <span className="truncate">{game.publishers[0] || game.developers[0] || '—'}</span>
            </p>
            <div className="flex flex-wrap gap-1">
              {game.genres.slice(0, 3).map((g) => (
                <span key={g.id} className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/50">
                  {g.description}
                </span>
              ))}
            </div>
          </>
        )}

        <div className="mt-auto flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-xs text-white/50">
            {showMetacritic && game.metacritic && (
              <span className="flex items-center gap-0.5 text-steam-blue">
                <Star className="h-3 w-3 fill-current" />
                {game.metacritic.score}
              </span>
            )}
            {!isCompact && showRecommendations && game.recommendations && (
              <span className="flex items-center gap-0.5">
                <ThumbsUp className="h-3 w-3" />
                {game.recommendations.total.toLocaleString()}
              </span>
            )}
          </div>
          {priceBadge(game, t.freeLabel, currency)}
        </div>
      </div>
    </Link>
  )
}
