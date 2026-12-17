import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Heart, Share2, Check } from 'lucide-react'
import { useSettings } from '../store/useSettings'
import { useCatalog } from '../store/useCatalog'
import GameCard from '../components/GameCard'

export default function WishlistPage() {
  const [params] = useSearchParams()
  const savedIds = useSettings((s) => s.wishlist)
  const games = useCatalog((s) => s.games)
  const [copied, setCopied] = useState(false)

  const sharedIds = useMemo(() => {
    const raw = params.get('ids')
    if (!raw) return null
    return raw
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0)
  }, [params])

  const activeIds = sharedIds ?? savedIds
  const items = useMemo(
    () => games.filter((g) => activeIds.includes(g.steam_appid)),
    [games, activeIds],
  )

  const copyShareUrl = async () => {
    if (activeIds.length === 0) return
    const url = `${window.location.origin}/wishlist?ids=${activeIds.join(',')}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-rose-400" />
          <h1 className="text-lg font-bold text-white">
            {sharedIds ? 'Shared Wishlist' : 'Your Wishlist'}
          </h1>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/60">
            {items.length}
          </span>
        </div>

        {activeIds.length > 0 && (
          <button
            type="button"
            onClick={() => void copyShareUrl()}
            className="flex items-center gap-1.5 rounded-lg bg-steam-accent px-3 py-2 text-xs font-semibold text-white transition hover:bg-steam-blue"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            {copied ? 'Link copied!' : 'Copy share link'}
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((g) => (
            <GameCard key={g.steam_appid} game={g} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-white/5 bg-steam-dark py-20 text-center">
          <Heart className="h-10 w-10 text-white/15" />
          <p className="text-sm text-white/45">No saved games yet.</p>
          <Link to="/" className="text-xs font-medium text-steam-blue hover:underline">
            Browse the catalog →
          </Link>
        </div>
      )}
    </div>
  )
}
