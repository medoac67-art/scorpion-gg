import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  fetchSteamGameDetails,
  getSteamGame,
  steamStoreUrl,
  steamSearchUrl,
} from '../lib/steamApi'
import { useCatalog } from '../store/useCatalog'
import { formatPrice, useSettings } from '../store/useSettings'
import type { SteamGame } from '../types/steam'
import ScreenshotCarousel from '../components/ScreenshotCarousel'
import DownloadSources from '../components/DownloadSources'
import {
  Star,
  ThumbsUp,
  Calendar,
  Users,
  Building2,
  ExternalLink,
  Cpu,
  Heart,
  Copy,
  Check,
  LoaderCircle,
} from 'lucide-react'

export default function GameDetailPage() {
  const { appid: rawAppid = '' } = useParams<{ appid: string }>()
  const appid = Number(rawAppid)
  const catalog = useCatalog((s) => s.games)
  const mergeGames = useCatalog((s) => s.mergeGames)
  const currency = useSettings((s) => s.site.currency)
  const wishlist = useSettings((s) => s.wishlist)
  const toggleWishlist = useSettings((s) => s.toggleWishlist)
  const showScreenshots = useSettings((s) => s.display.showScreenshots)
  const showRequirements = useSettings((s) => s.display.showRequirements)

  const initial = getSteamGame(appid, catalog)
  const [game, setGame] = useState<SteamGame | undefined>(initial)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [copiedSpecs, setCopiedSpecs] = useState(false)

  useEffect(() => {
    setImgError(false)
    const found = getSteamGame(appid, catalog)
    setGame(found)

    if (!Number.isFinite(appid) || appid <= 0) return
    if (found && !found.is_lite && found.screenshots.length > 0 && found.pc_requirements?.minimum) {
      return
    }

    let cancelled = false
    setLoadingDetails(true)
    fetchSteamGameDetails(appid)
      .then((detailed) => {
        if (cancelled || !detailed) return
        setGame(detailed)
        mergeGames([detailed])
      })
      .finally(() => {
        if (!cancelled) setLoadingDetails(false)
      })

    return () => {
      cancelled = true
    }
  }, [appid, catalog, mergeGames])

  if (!game && loadingDetails) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 px-4 py-24 text-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-steam-blue" />
        <p className="text-sm text-white/50">Loading game details from Steam…</p>
      </div>
    )
  }

  if (!game) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 py-24 text-center">
        <p className="text-lg font-semibold text-white/70">Game not found</p>
        <p className="text-sm text-white/40">
          AppID {rawAppid} could not be loaded right now.
        </p>
        <div className="flex gap-2">
          <Link
            to="/"
            className="rounded-lg bg-steam-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-steam-blue"
          >
            Back to Store
          </Link>
          <a
            href={steamSearchUrl(rawAppid)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-white/70 transition hover:bg-white/10"
          >
            <ExternalLink className="h-4 w-4" /> Search Steam
          </a>
        </div>
      </div>
    )
  }

  const reqs = game.pc_requirements?.minimum ?? ''
  const reqsRec = game.pc_requirements?.recommended ?? ''
  const liked = wishlist.includes(game.steam_appid)

  const copySpecs = async () => {
    const text = [
      `${game.name} — PC Requirements`,
      reqs ? `\nMinimum:\n${reqs}` : '',
      reqsRec ? `\nRecommended:\n${reqsRec}` : '',
    ]
      .filter(Boolean)
      .join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopiedSpecs(true)
      setTimeout(() => setCopiedSpecs(false), 1800)
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <Link to="/" className="text-xs text-white/40 transition hover:text-white/70">
          ← Back to Store
        </Link>
        {loadingDetails && (
          <span className="flex items-center gap-1.5 text-xs text-steam-blue">
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            Fetching full details…
          </span>
        )}
      </div>

      {/* Hero */}
      <div className="overflow-hidden rounded-xl border border-black/30">
        <div className="relative h-64 bg-steam-dark sm:h-80">
          {!imgError ? (
            <img
              src={game.header_image}
              alt={game.name}
              className="absolute inset-0 h-full w-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-steam-card to-steam-bg p-6 text-2xl font-bold text-white/20">
              {game.name}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-steam-bg via-steam-bg/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-5 sm:p-6">
            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">{game.name}</h1>
              <p className="mt-1 text-xs text-white/50">AppID {game.steam_appid}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleWishlist(game.steam_appid)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                liked
                  ? 'bg-rose-500 text-white'
                  : 'bg-black/60 text-white/80 hover:bg-black/80 hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
              {liked ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        {/* Info bar */}
        <div className="bg-steam-bg p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/60">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {game.release_date.coming_soon
                ? 'Coming soon'
                : game.release_date.date || 'Date unknown'}
            </span>
            {game.developers[0] && (
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" /> {game.developers[0]}
              </span>
            )}
            {game.publishers[0] && (
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" /> {game.publishers[0]}
              </span>
            )}
            {game.metacritic && (
              <span className="flex items-center gap-1 text-steam-blue">
                <Star className="h-3.5 w-3.5 fill-current" />
                {game.metacritic.score}/100
              </span>
            )}
            {game.recommendations && (
              <span className="flex items-center gap-1">
                <ThumbsUp className="h-3.5 w-3.5" />
                {game.recommendations.total.toLocaleString()} reviews
              </span>
            )}
          </div>

          {game.genres.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {game.genres.map((g) => (
                <span key={g.id} className="rounded bg-white/5 px-2 py-0.5 text-xs text-white/55">
                  {g.description}
                </span>
              ))}
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {game.platforms.windows && (
              <span className="rounded bg-black/30 px-2 py-0.5 text-xs text-white/55">Windows</span>
            )}
            {game.platforms.mac && (
              <span className="rounded bg-black/30 px-2 py-0.5 text-xs text-white/55">macOS</span>
            )}
            {game.platforms.linux && (
              <span className="rounded bg-black/30 px-2 py-0.5 text-xs text-white/55">Linux</span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {game.is_free ? (
              <span className="rounded-lg bg-steam-discount px-4 py-2 text-sm font-bold text-steam-discountText">
                Free to Play
              </span>
            ) : game.price_overview ? (
              <div className="flex items-center gap-2">
                {game.price_overview.discount_percent > 0 && (
                  <span className="rounded-lg bg-steam-discount px-2 py-1 text-sm font-bold text-steam-discountText">
                    -{game.price_overview.discount_percent}%
                  </span>
                )}
                <span className="rounded-lg bg-steam-accent px-4 py-2 text-sm font-bold text-white">
                  {formatPrice(game.price_overview.final, currency)}
                </span>
              </div>
            ) : null}
            <a
              href={steamStoreUrl(game.steam_appid)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-white/55 transition hover:text-steam-blue"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Store Page
            </a>
          </div>
        </div>
      </div>

      {/* Download sources */}
      <div className="mt-6">
        <DownloadSources game={game} />
      </div>

      {/* Description */}
      {(game.detailed_description || game.short_description) && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold text-white/80">About</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-white/60">
            {game.detailed_description || game.short_description}
          </p>
        </section>
      )}

      {/* Screenshots */}
      {showScreenshots && game.screenshots.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold text-white/80">Screenshots</h2>
          <ScreenshotCarousel screenshots={game.screenshots.map((s) => s.path_thumbnail)} />
        </section>
      )}

      {/* Trailers */}
      {game.movies && game.movies.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold text-white/80">Trailer</h2>
          <video
            controls
            poster={game.movies[0].thumbnail}
            className="w-full overflow-hidden rounded-xl border border-white/10 bg-black"
          >
            <source src={game.movies[0].mp4.max || game.movies[0].mp4[480]} type="video/mp4" />
          </video>
        </section>
      )}

      {/* Requirements */}
      {showRequirements && reqs && (
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white/80">
              <Cpu className="h-4 w-4 text-steam-blue" /> PC Requirements
            </h2>
            <button
              type="button"
              onClick={() => void copySpecs()}
              className="flex items-center gap-1 rounded-md bg-white/5 px-2.5 py-1 text-xs text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              {copiedSpecs ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedSpecs ? 'Copied!' : 'Copy Specs'}
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ReqCard title="Minimum" text={reqs} />
            {reqsRec && <ReqCard title="Recommended" text={reqsRec} accent />}
          </div>
        </section>
      )}
    </div>
  )
}

function ReqCard({ title, text, accent }: { title: string; text: string; accent?: boolean }) {
  return (
    <div
      className={`rounded-lg border p-4 text-xs ${
        accent ? 'border-steam-blue/30 bg-steam-blue/5' : 'border-white/5 bg-steam-dark'
      }`}
    >
      <p className={`mb-2 font-bold ${accent ? 'text-steam-blue' : 'text-white/55'}`}>{title}</p>
      <p className="whitespace-pre-line leading-relaxed text-white/65">{text}</p>
    </div>
  )
}
