import { useParams, Link, useSearchParams } from 'react-router-dom'
import {
  STEAM_FEATURED_GAMES,
  getSteamGame,
  getSteamGameByName,
  steamStoreUrl,
  steamSearchUrl,
} from '../lib/steamApi'
import { useSettings } from '../store/useSettings'
import { useLibrary } from '../store/useLibrary'
import { checkGameCompatibility } from '../lib/specCheck'
import { useT } from '../lib/i18n'
import { formatUsdCents } from '../lib/currency'
import { playHeartSound } from '../lib/soundFx'
import ScreenshotCarousel from '../components/ScreenshotCarousel'
import DownloadSources from '../components/DownloadSources'
import GameCard from '../components/GameCard'
import {
  Star,
  ThumbsUp,
  Calendar,
  Users,
  Building2,
  ExternalLink,
  Cpu,
  Heart,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Copy,
  Check,
  Printer,
} from 'lucide-react'
import { useMemo, useState } from 'react'

export default function GameDetailPage() {
  const { appid: rawAppid = '' } = useParams<{ appid: string }>()
  const appid = Number(rawAppid)
  const [searchParams] = useSearchParams()
  const search = searchParams.get('q')?.trim().toLowerCase() || ''
  const game = search ? getSteamGameByName(search) : getSteamGame(appid)
  const display = useSettings((s) => s.display)
  const lang = useSettings((s) => s.site.language)
  const currency = useSettings((s) => s.site.currency ?? 'USD')
  const t = useT(lang)
  const wishlist = useLibrary((s) => s.wishlist)
  const toggleWishlist = useLibrary((s) => s.toggleWishlist)
  const pcSpecs = useLibrary((s) => s.pcSpecs)
  const [imgError, setImgError] = useState(false)
  const [copiedSpecs, setCopiedSpecs] = useState(false)

  const similarGames = useMemo(() => {
    if (!game) return []
    const genreSet = new Set(game.genres.map((g) => g.description))
    return STEAM_FEATURED_GAMES.filter(
      (g) => g.steam_appid !== game.steam_appid && g.genres.some((gn) => genreSet.has(gn.description)),
    )
      .sort((a, b) => (b.metacritic?.score ?? 0) - (a.metacritic?.score ?? 0))
      .slice(0, 4)
  }, [game])

  if (!game) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 py-24 text-center">
        <p className="text-lg font-semibold text-white/70">{t.gameNotFound}</p>
        <p className="text-sm text-white/40">{t.gameNotFoundSub}</p>
        <div className="flex gap-2">
          <Link
            to="/"
            className="rounded-lg bg-steam-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-steam-blue"
          >
            {t.backToStore}
          </Link>
          <a
            href={steamSearchUrl('')}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-white/70 transition hover:bg-white/10"
          >
            <ExternalLink className="h-4 w-4" /> {t.searchSteam}
          </a>
        </div>
      </div>
    )
  }

  const saved = wishlist.includes(game.steam_appid)
  const compat = checkGameCompatibility(game, pcSpecs)
  const reqs = game.pc_requirements?.minimum ?? ''
  const reqsRec = game.pc_requirements?.recommended ?? ''

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Link to="/" className="mb-4 inline-block text-xs text-white/40 transition hover:text-white/70">
        ← {t.backToStore}
      </Link>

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
          <div className="absolute bottom-0 inset-x-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{game.name}</h1>
            <button
              type="button"
              onClick={() => {
                playHeartSound(!saved)
                toggleWishlist(game.steam_appid)
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                saved
                  ? 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                  : 'border-white/20 bg-black/50 text-white hover:bg-white/10'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'heart-pop fill-current' : ''}`} />
              {saved ? t.inWishlist : t.addToWishlist}
            </button>
          </div>
        </div>

        {/* Info bar */}
        <div className="bg-steam-bg p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/60">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {game.release_date.coming_soon
                ? t.comingSoon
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
            {display.showMetacritic && game.metacritic && (
              <span className="flex items-center gap-1 text-steam-blue">
                <Star className="h-3.5 w-3.5 fill-current" />
                {game.metacritic.score}/100
              </span>
            )}
            {display.showRecommendations && game.recommendations && (
              <span className="flex items-center gap-1">
                <ThumbsUp className="h-3.5 w-3.5" />
                {game.recommendations.total.toLocaleString()} {t.recommendations}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {game.genres.map((g) => (
              <span key={g.id} className="rounded bg-white/5 px-2 py-0.5 text-xs text-white/50">
                {g.description}
              </span>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {game.platforms.windows && (
              <span className="rounded bg-black/30 px-2 py-0.5 text-xs text-white/50">Windows</span>
            )}
            {game.platforms.mac && (
              <span className="rounded bg-black/30 px-2 py-0.5 text-xs text-white/50">macOS</span>
            )}
            {game.platforms.linux && (
              <span className="rounded bg-black/30 px-2 py-0.5 text-xs text-white/50">Linux</span>
            )}
          </div>

          {/* Price */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {game.is_free ? (
              <span className="rounded-lg bg-steam-discount px-4 py-2 text-sm font-bold text-steam-discountText">
                {t.freeToPlay}
              </span>
            ) : game.price_overview ? (
              <div className="flex items-center gap-3">
                {game.price_overview.discount_percent > 0 && (
                  <span className="rounded-lg bg-steam-discount px-2 py-1 text-sm font-bold text-steam-discountText">
                    -{game.price_overview.discount_percent}%
                  </span>
                )}
                <span className="rounded-lg bg-steam-accent px-4 py-2 text-sm font-bold text-white">
                  {formatUsdCents(game.price_overview.final, currency)}
                </span>
              </div>
            ) : null}
            <a
              href={steamStoreUrl(game.steam_appid)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-white/50 transition hover:text-steam-blue"
            >
              <ExternalLink className="h-3.5 w-3.5" /> {t.viewOnSteam}
            </a>
          </div>
        </div>
      </div>

      {/* PC Spec Check */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-steam-dark p-4">
        <div className="flex items-center gap-3">
          {compat.status === 'good' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          ) : compat.status === 'ok' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-amber-400" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
          )}
          <div>
            <p className="text-xs font-bold text-white">{t.pcCheckTitle}</p>
            <p className="text-xs text-white/60">
              {compat.status === 'good'
                ? t.pcCheckGood
                : compat.status === 'ok'
                  ? t.pcCheckOk
                  : t.pcCheckLow}{' '}
              ({pcSpecs.ramGb} GB RAM{compat.minRamGb ? ` / min ${compat.minRamGb} GB` : ''})
            </p>
          </div>
        </div>
        <Link to="/settings" className="text-xs font-semibold text-steam-blue hover:underline">
          {t.pcSpecsTab} →
        </Link>
      </div>

      {/* Download sources */}
      <div className="mt-6">
        <DownloadSources game={game} />
      </div>

      {/* Description */}
      {(game.detailed_description || game.short_description) && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold text-white/70">{t.about}</h2>
          <p className="text-sm leading-relaxed text-white/60">
            {game.detailed_description || game.short_description}
          </p>
        </section>
      )}

      {/* Screenshots */}
      {display.showScreenshots && game.screenshots.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold text-white/70">{t.screenshots}</h2>
          <ScreenshotCarousel screenshots={game.screenshots.map((s) => s.path_thumbnail)} />
        </section>
      )}

      {/* Requirements */}
      {display.showRequirements && reqs && (
        <section className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white/70">
              <Cpu className="h-4 w-4 text-steam-blue" /> {t.pcRequirements}
            </h2>
            <div className="no-print flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const text = `${game.name} — PC Requirements\nMinimum: ${reqs}${reqsRec ? `\nRecommended: ${reqsRec}` : ''}`
                  try {
                    await navigator.clipboard.writeText(text)
                    setCopiedSpecs(true)
                    setTimeout(() => setCopiedSpecs(false), 1800)
                  } catch {
                    // ignore
                  }
                }}
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-steam-dark px-2.5 py-1 text-xs font-medium text-white/75 transition hover:border-steam-blue/50 hover:text-white"
              >
                {copiedSpecs ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-steam-blue" />}
                {copiedSpecs ? t.copied : t.copySpecs}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-steam-dark px-2.5 py-1 text-xs font-medium text-white/75 transition hover:border-steam-blue/50 hover:text-white"
              >
                <Printer className="h-3.5 w-3.5 text-steam-blue" />
                {t.printPdf}
              </button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ReqCard title={t.minimum} text={reqs} />
            {reqsRec && <ReqCard title={t.recommended} text={reqsRec} accent />}
          </div>
        </section>
      )}

      {/* Metacritic link */}
      {display.showMetacritic && game.metacritic && (
        <section className="mt-6">
          <a
            href={game.metacritic.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-2 text-xs text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Metacritic · {game.metacritic.score}/100
          </a>
        </section>
      )}

      {/* Similar Games */}
      {similarGames.length > 0 && (
        <section className="mt-8 border-t border-white/5 pt-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <Sparkles className="h-4 w-4 text-steam-blue" /> {t.similarGames}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {similarGames.map((g) => (
              <GameCard key={g.steam_appid} game={g} view="compact" />
            ))}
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
      <p className={`mb-2 font-bold ${accent ? 'text-steam-blue' : 'text-white/50'}`}>{title}</p>
      <p className="whitespace-pre-line leading-relaxed text-white/60">{text}</p>
    </div>
  )
}
