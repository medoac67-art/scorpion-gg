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
import GameReviews from '../components/GameReviews'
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
  Download,
  X,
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
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)

  useEffect(() => {
    setImgError(false)
    setDownloadModalOpen(false)
    const found = getSteamGame(appid, catalog)
    setGame(found)

    if (!Number.isFinite(appid) || appid <= 0) return
    if (found?.is_custom) return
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

  useEffect(() => {
    if (!downloadModalOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [downloadModalOpen])

  if (!game && loadingDetails) {
    return (
      <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-3 px-6 py-24 text-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#f0f1f7]" />
        <p className="text-sm text-[#8e919b]">Loading game details…</p>
      </div>
    )
  }

  if (!game) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-6 py-24 text-center">
        <p className="text-lg font-semibold text-[#f0f1f7]">Game not found</p>
        <div className="flex gap-2">
          <Link
            to="/catalogue"
            className="rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#0d0d0d]"
          >
            Back to Catalogue
          </Link>
          <a
            href={steamSearchUrl(rawAppid)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#f0f1f7]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Search Store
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
    <div className="pb-12">
      {/* Full-Width Hero Backdrop */}
      <div className="relative h-[280px] w-full overflow-hidden bg-[#0d0d0d] sm:h-[360px]">
        {!imgError ? (
          <img
            src={game.header_image}
            alt={game.name}
            className="h-full w-full object-cover object-center"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#18181b] text-2xl font-bold text-white/20">
            {game.name}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/90 via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-[1240px] px-6 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#f0f1f7] sm:text-4xl">
            {game.name}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDownloadModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[#0d0d0d] transition hover:bg-white/90"
            >
              <Download className="h-4 w-4" />
              Download options
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(game.steam_appid)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/40 px-4 py-2.5 text-xs font-semibold text-[#f0f1f7] backdrop-blur transition hover:bg-white/15"
            >
              <Heart className={`h-4 w-4 ${liked ? 'fill-rose-400 text-rose-400' : ''}`} />
              {liked ? 'Saved' : 'Save'}
            </button>
            {!game.is_custom && (
              <a
                href={steamStoreUrl(game.steam_appid)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/30 px-4 py-2.5 text-xs font-medium text-[#d0d1d7] backdrop-blur transition hover:bg-white/10 hover:text-[#f0f1f7]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Store page
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Column + Side Rail */}
      <div className="mx-auto mt-6 grid max-w-[1240px] gap-6 px-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {(game.detailed_description || game.short_description) && (
            <section className="rounded-xl border border-white/[0.08] bg-[#18181b] p-5">
              <h2 className="mb-2 text-sm font-bold text-[#f0f1f7]">About</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#d0d1d7]">
                {game.detailed_description || game.short_description}
              </p>
            </section>
          )}

          {showScreenshots && game.screenshots.length > 0 && (
            <section className="rounded-xl border border-white/[0.08] bg-[#18181b] p-5">
              <h2 className="mb-3 text-sm font-bold text-[#f0f1f7]">Screenshots</h2>
              <ScreenshotCarousel screenshots={game.screenshots.map((s) => s.path_thumbnail)} />
            </section>
          )}

          {game.movies && game.movies.length > 0 && (
            <section className="rounded-xl border border-white/[0.08] bg-[#18181b] p-5">
              <h2 className="mb-3 text-sm font-bold text-[#f0f1f7]">Trailer</h2>
              <video
                controls
                poster={game.movies[0].thumbnail}
                className="w-full overflow-hidden rounded-lg border border-white/10 bg-black"
              >
                <source src={game.movies[0].mp4.max || game.movies[0].mp4[480]} type="video/mp4" />
              </video>
            </section>
          )}

          {showRequirements && reqs && (
            <section className="rounded-xl border border-white/[0.08] bg-[#18181b] p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-[#f0f1f7]">
                  <Cpu className="h-4 w-4 text-[#8e919b]" /> System Requirements
                </h2>
                <button
                  type="button"
                  onClick={() => void copySpecs()}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-[#d0d1d7] hover:bg-white/10 hover:text-[#f0f1f7]"
                >
                  {copiedSpecs ? <Check className="h-3.5 w-3.5 text-[#1c9749]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedSpecs ? 'Copied' : 'Copy specs'}
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-white/[0.06] bg-[#121212] p-3.5 text-xs">
                  <p className="mb-1.5 font-semibold text-[#f0f1f7]/80">Minimum</p>
                  <p className="whitespace-pre-line leading-relaxed text-[#8e919b]">{reqs}</p>
                </div>
                {reqsRec && (
                  <div className="rounded-lg border border-white/10 bg-[#121212] p-3.5 text-xs">
                    <p className="mb-1.5 font-semibold text-[#f0f1f7]">Recommended</p>
                    <p className="whitespace-pre-line leading-relaxed text-[#d0d1d7]">{reqsRec}</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Live Community Reviews, Ratings & Likes */}
          {!game.is_custom && <GameReviews appid={game.steam_appid} />}
        </div>

        {/* Right Details Rail */}
        <aside className="space-y-4">
          {game.cover_image && (
            <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#18181b]">
              <img
                src={game.cover_image}
                alt={`${game.name} cover`}
                className="h-auto w-full object-cover"
              />
            </div>
          )}
          <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#18181b] p-5 text-xs">
            <h2 className="text-sm font-bold text-[#f0f1f7]">Details</h2>
            {game.original_size && (
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                <span className="text-[#8e919b]">Original Size</span>
                <span className="font-semibold text-[#f0f1f7]">{game.original_size}</span>
              </div>
            )}
            {game.repack_size && (
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                <span className="text-[#8e919b]">Archive Size</span>
                <span className="font-semibold text-[#16b195]">{game.repack_size}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
              <span className="text-[#8e919b]">Price</span>
              {game.is_free ? (
                <span className="font-semibold text-[#16b195]">Free to Play</span>
              ) : game.price_overview ? (
                <span className="font-semibold text-[#f0f1f7]">
                  {formatPrice(game.price_overview.final, currency)}
                </span>
              ) : (
                <span className="text-[#8e919b]">—</span>
              )}
            </div>

            <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
              <span className="flex items-center gap-1.5 text-[#8e919b]">
                <Calendar className="h-3.5 w-3.5" /> Release
              </span>
              <span className="text-[#d0d1d7]">
                {game.release_date.coming_soon ? 'Coming soon' : game.release_date.date || '—'}
              </span>
            </div>

            {game.developers[0] && (
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                <span className="flex items-center gap-1.5 text-[#8e919b]">
                  <Users className="h-3.5 w-3.5" /> Developer
                </span>
                <span className="max-w-[160px] truncate text-right text-[#d0d1d7]">
                  {game.developers[0]}
                </span>
              </div>
            )}

            {game.publishers[0] && (
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                <span className="flex items-center gap-1.5 text-[#8e919b]">
                  <Building2 className="h-3.5 w-3.5" /> Publisher
                </span>
                <span className="max-w-[160px] truncate text-right text-[#d0d1d7]">
                  {game.publishers[0]}
                </span>
              </div>
            )}

            {game.metacritic && (
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                <span className="flex items-center gap-1.5 text-[#8e919b]">
                  <Star className="h-3.5 w-3.5" /> Rating
                </span>
                <span className="font-semibold text-[#f0f1f7]">{game.metacritic.score}/100</span>
              </div>
            )}

            {game.recommendations && (
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                <span className="flex items-center gap-1.5 text-[#8e919b]">
                  <ThumbsUp className="h-3.5 w-3.5" /> Recommendations
                </span>
                <span className="text-[#d0d1d7]">
                  {game.recommendations.total.toLocaleString()}
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {game.genres.map((g) => (
                <span key={g.id} className="rounded-md bg-white/[0.07] px-2 py-0.5 text-[11px] text-[#d0d1d7]">
                  {g.description}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#18181b] p-4">
            <button
              type="button"
              onClick={() => setDownloadModalOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-xs font-bold text-[#0d0d0d] transition hover:bg-white/90"
            >
              <Download className="h-4 w-4" />
              Open download options
            </button>
          </div>
        </aside>
      </div>

      {/* Download Options Modal */}
      {downloadModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDownloadModalOpen(false)
          }}
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#18181b] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#f0f1f7]">Download options</h3>
                <p className="text-xs text-[#8e919b]">{game.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setDownloadModalOpen(false)}
                className="rounded-lg p-1.5 text-[#8e919b] hover:bg-white/10 hover:text-[#f0f1f7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">
              <DownloadSources game={game} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
