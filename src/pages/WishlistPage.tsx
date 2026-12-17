import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLibrary } from '../store/useLibrary'
import { useSettings } from '../store/useSettings'
import { STEAM_FEATURED_GAMES } from '../lib/steamApi'
import { isRtlLang, useT } from '../lib/i18n'
import GameCard from '../components/GameCard'
import { Check, Heart, Share2, Trash2, Download } from 'lucide-react'

export default function WishlistPage() {
  const [params, setParams] = useSearchParams()
  const sharedParam = params.get('ids')
  const wishlist = useLibrary((s) => s.wishlist)
  const setWishlist = useLibrary((s) => s.setWishlist)
  const clearWishlist = useLibrary((s) => s.clearWishlist)
  const cardView = useSettings((s) => s.display.cardView)
  const lang = useSettings((s) => s.site.language)
  const isAr = isRtlLang(lang)
  const t = useT(lang)
  const [copied, setCopied] = useState(false)

  const sharedIds = useMemo(() => {
    if (!sharedParam) return null
    const parsed = sharedParam
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0)
    return parsed.length > 0 ? parsed : null
  }, [sharedParam])

  const activeIds = sharedIds ?? wishlist
  const games = STEAM_FEATURED_GAMES.filter((g) => activeIds.includes(g.steam_appid))

  const handleShare = async () => {
    if (games.length === 0) return
    const url = `${window.location.origin}/wishlist?ids=${games.map((g) => g.steam_appid).join(',')}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt(isAr ? 'انسخ هاد الرابط:' : 'Copy this link:', url)
    }
  }

  const handleSaveShared = () => {
    if (!sharedIds) return
    setWishlist([...wishlist, ...sharedIds])
    setParams({})
  }

  const containerClass =
    cardView === 'list'
      ? 'flex flex-col gap-2.5'
      : cardView === 'compact'
        ? 'grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'
        : 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
            <Heart className="h-5 w-5 fill-current" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">
              {sharedIds ? (isAr ? 'قائمة مشاركة' : 'Shared Wishlist') : t.wishlistTitle}
            </h1>
            <p className="text-xs text-white/40">{t.savedGames(games.length)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {sharedIds && (
            <button
              type="button"
              onClick={handleSaveShared}
              className="flex items-center gap-1.5 rounded-lg bg-steam-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-steam-blue"
            >
              <Download className="h-3.5 w-3.5" />
              {isAr ? 'حفظ فمفضلتي' : 'Save to my wishlist'}
            </button>
          )}
          {games.length > 0 && (
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-steam-dark px-3 py-1.5 text-xs font-semibold text-white/80 transition hover:border-steam-blue/50 hover:text-white"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Share2 className="h-3.5 w-3.5 text-steam-blue" />
              )}
              {copied
                ? isAr
                  ? 'تم نسخ الرابط!'
                  : 'Link copied!'
                : isAr
                  ? 'مشاركة الرابط'
                  : 'Share link'}
            </button>
          )}
          {!sharedIds && games.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-white/60 transition hover:bg-red-500/15 hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.clearAll}
            </button>
          )}
        </div>
      </div>

      {games.length > 0 ? (
        <div className={containerClass}>
          {games.map((g) => (
            <GameCard key={g.steam_appid} game={g} view={cardView} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-white/5 bg-steam-dark py-20 text-center">
          <Heart className="h-12 w-12 text-white/15" />
          <p className="text-sm font-semibold text-white/60">{t.wishlistEmpty}</p>
          <p className="text-xs text-white/40">{t.wishlistEmptySub}</p>
          <Link
            to="/"
            className="mt-2 rounded-lg bg-steam-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-steam-blue"
          >
            {t.backToStore}
          </Link>
        </div>
      )}
    </div>
  )
}
