import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, LoaderCircle, ArrowRight } from 'lucide-react'
import { useCatalog } from '../store/useCatalog'
import { expandSearchAliases, searchSteamLive } from '../lib/steamApi'
import type { SteamGame } from '../types/steam'

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [liveResults, setLiveResults] = useState<SteamGame[]>([])
  const [searchingLive, setSearchingLive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const games = useCatalog((s) => s.games)
  const mergeGames = useCatalog((s) => s.mergeGames)

  // Lock background page scroll strictly while modal is open
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    const prevOverscroll = document.documentElement.style.overscrollBehavior
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overscrollBehavior = 'none'
    const timer = setTimeout(() => inputRef.current?.focus(), 20)
    return () => {
      clearTimeout(timer)
      document.body.style.overflow = prevOverflow
      document.documentElement.style.overscrollBehavior = prevOverscroll
    }
  }, [open])

  // Escape closes
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Live Steam search with debounce
  useEffect(() => {
    if (!open) return
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setLiveResults([])
      setSearchingLive(false)
      return
    }
    let cancelled = false
    setSearchingLive(true)
    const timer = setTimeout(async () => {
      const variants = expandSearchAliases(trimmed)
      const fetched = await Promise.all(variants.slice(0, 2).map((v) => searchSteamLive(v)))
      if (cancelled) return
      const map = new Map<number, SteamGame>()
      for (const batch of fetched) {
        for (const item of batch) {
          if (!map.has(item.steam_appid)) map.set(item.steam_appid, item)
        }
      }
      const list = Array.from(map.values())
      if (list.length > 0) mergeGames(list)
      setLiveResults(list)
      setSearchingLive(false)
    }, 320)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, open, mergeGames])

  const localResults = useMemo(() => {
    const trimmed = query.trim()
    if (!trimmed) return games.slice(0, 12)
    const variants = expandSearchAliases(trimmed)
    const out: SteamGame[] = []
    for (const g of games) {
      const name = g.name.toLowerCase()
      const matched = variants.some((v) => name.includes(v))
      if (matched) {
        out.push(g)
        if (out.length >= 40) break
      }
    }
    return out
  }, [query, games])

  const combinedResults = useMemo(() => {
    const map = new Map<number, SteamGame>()
    for (const g of localResults) map.set(g.steam_appid, g)
    for (const g of liveResults) {
      if (!map.has(g.steam_appid)) map.set(g.steam_appid, g)
    }
    return Array.from(map.values()).slice(0, 50)
  }, [localResults, liveResults])

  if (!open) return null

  const openGame = (appid: number) => {
    onClose()
    setQuery('')
    navigate(`/games/${appid}`)
  }

  const submitAll = () => {
    const q = query.trim()
    onClose()
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/')
    setQuery('')
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 p-4 pt-16 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-steam-dark shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-steam-blue" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitAll()
            }}
            placeholder="Search all Steam games (e.g. GTA, Elden Ring, Cyberpunk)..."
            className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/35"
          />
          {searchingLive && <LoaderCircle className="h-4 w-4 animate-spin text-steam-blue" />}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-white/40 transition hover:bg-white/10 hover:text-white"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {combinedResults.length > 0 ? (
            <div className="space-y-1">
              {combinedResults.map((g) => (
                <button
                  key={g.steam_appid}
                  type="button"
                  onClick={() => openGame(g.steam_appid)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-white/10"
                >
                  <img
                    src={g.header_image}
                    alt={g.name}
                    loading="lazy"
                    className="h-10 w-20 shrink-0 rounded bg-steam-bg object-cover"
                    onError={(e) => {
                      ;(e.currentTarget as HTMLImageElement).style.opacity = '0.2'
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">{g.name}</p>
                    <p className="text-[11px] text-white/40">
                      AppID {g.steam_appid}
                      {g.is_free
                        ? ' · Free'
                        : g.price_overview
                          ? ` · ${g.price_overview.display}`
                          : ''}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-white/25" />
                </button>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-white/40">
              {searchingLive ? 'Searching live Steam store…' : 'No matching games found.'}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-steam-bg/60 px-4 py-2 text-[11px] text-white/40">
          <span>
            Showing {combinedResults.length} results · Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-white/70">Enter</kbd> to view all
          </span>
          <span>
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-white/70">Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  )
}
