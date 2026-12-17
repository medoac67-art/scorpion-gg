import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { SteamGame } from '../types/steam'
import { useLibrary } from '../store/useLibrary'
import { useSettings } from '../store/useSettings'
import { useT } from '../lib/i18n'
import { formatUsdCents } from '../lib/currency'
import { playHeartSound } from '../lib/soundFx'
import { ChevronLeft, ChevronRight, Heart, Star } from 'lucide-react'

export default function HeroSlider({ games }: { games: SteamGame[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const lang = useSettings((s) => s.site.language)
  const currency = useSettings((s) => s.site.currency ?? 'USD')
  const t = useT(lang)
  const wishlist = useLibrary((s) => s.wishlist)
  const toggleWishlist = useLibrary((s) => s.toggleWishlist)

  const slides = games.slice(0, 5)
  const safeIndex = slides.length > 0 ? index % slides.length : 0

  useEffect(() => {
    if (paused || slides.length <= 1) return
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length)
    }, 5500)
    return () => window.clearInterval(timer)
  }, [paused, slides.length])

  if (slides.length === 0) return null
  const game = slides[safeIndex]
  const saved = wishlist.includes(game.steam_appid)

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length)
  const next = () => setIndex((i) => (i + 1) % slides.length)

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-black/40 bg-steam-dark shadow-xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-64 sm:h-80 md:h-[340px]">
        <img
          key={game.steam_appid}
          src={game.header_image}
          alt={game.name}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-steam-dark via-steam-dark/65 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-steam-dark/90 via-steam-dark/40 to-transparent rtl:bg-gradient-to-l" />

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 sm:p-7 md:max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-steam-accent px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              {t.featured}
            </span>
            {game.metacritic && (
              <span className="flex items-center gap-1 rounded bg-black/50 px-2 py-0.5 text-xs font-semibold text-steam-blue">
                <Star className="h-3 w-3 fill-current" />
                {game.metacritic.score}
              </span>
            )}
            {game.is_free ? (
              <span className="rounded bg-steam-discount px-2 py-0.5 text-xs font-bold text-steam-discountText">
                {t.freeToPlay}
              </span>
            ) : (
              game.price_overview && (
                <span className="flex items-center gap-1.5 rounded bg-black/50 px-2 py-0.5 text-xs font-semibold text-white">
                  {game.price_overview.discount_percent > 0 && (
                    <span className="font-bold text-steam-discountText">
                      -{game.price_overview.discount_percent}%
                    </span>
                  )}
                  {formatUsdCents(game.price_overview.final, currency)}
                </span>
              )
            )}
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
            {game.name}
          </h1>
          <p className="line-clamp-2 text-xs leading-relaxed text-white/75 sm:text-sm">
            {game.short_description}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              to={`/games/${game.steam_appid}`}
              className="rounded-lg bg-steam-accent px-4 py-2 text-xs font-bold text-white transition hover:bg-steam-blue sm:text-sm"
            >
              {t.viewGame}
            </Link>
            <button
              type="button"
              onClick={() => {
                playHeartSound(!saved)
                toggleWishlist(game.steam_appid)
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                saved
                  ? 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                  : 'border-white/20 bg-black/40 text-white/90 hover:bg-white/10'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'heart-pop fill-current' : ''}`} />
              {saved ? t.inWishlist : t.addToWishlist}
            </button>
          </div>
        </div>

        {/* Navigation Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white/80 transition hover:bg-black/75 hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white/80 transition hover:bg-black/75 hover:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Dots */}
      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 bg-steam-dark py-2.5">
          {slides.map((s, i) => (
            <button
              key={s.steam_appid}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                i === safeIndex ? 'w-6 bg-steam-blue' : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
