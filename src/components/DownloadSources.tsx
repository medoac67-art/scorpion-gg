import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { SteamGame } from '../types/steam'
import { steamStoreUrl } from '../lib/steamApi'
import { useSettings } from '../store/useSettings'
import {
  fetchAllResources,
  matchDownloads,
  type ResourceDownload,
} from '../lib/resources'
import {
  Store,
  Download,
  ExternalLink,
  LoaderCircle,
  AlertTriangle,
  Database,
} from 'lucide-react'

export default function DownloadSources({ game }: { game: SteamGame }) {
  const providers = useSettings((s) => s.resources.providers)
  const enabledCount = providers.filter((p) => p.enabled).length

  const [downloads, setDownloads] = useState<ResourceDownload[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (enabledCount === 0) {
      setDownloads([])
      setLoading(false)
      setError(null)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)
    fetchAllResources()
      .then((all) => {
        if (!cancelled) setDownloads(matchDownloads(game, all))
      })
      .catch(() => {
        // individual provider failures are tolerated; only surface if nothing loaded
        if (!cancelled) setError('Some resources could not be loaded.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [game, providers, enabledCount])

  const grouped = useMemo(() => {
    const map = new Map<string, ResourceDownload[]>()
    for (const d of downloads) {
      const arr = map.get(d.provider) ?? []
      arr.push(d)
      map.set(d.provider, arr)
    }
    return Array.from(map.entries())
  }, [downloads])

  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white/70">
        <Download className="h-4 w-4 text-steam-blue" />
        Download
      </h2>

      <div className="space-y-3">
        {/* Steam */}
        <a
          href={steamStoreUrl(game.steam_appid)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg bg-steam-accent px-4 py-3 transition hover:bg-steam-blue"
        >
          <Store className="h-5 w-5" />
          <span className="text-sm font-semibold">View on Steam</span>
          <ExternalLink className="ml-auto h-4 w-4 opacity-60" />
        </a>

        {/* Resources */}
        {enabledCount === 0 ? (
          <div className="rounded-lg border border-white/5 bg-steam-dark p-4 text-center">
            <Database className="mx-auto mb-2 h-6 w-6 text-white/20" />
            <p className="text-xs text-white/40">No resources added yet.</p>
            <Link to="/settings" className="mt-2 inline-block text-xs font-medium text-steam-blue hover:underline">
              Add a resource in Settings
            </Link>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-white/5 bg-steam-dark py-4 text-xs text-white/50">
            <LoaderCircle className="h-4 w-4 animate-spin text-steam-blue" />
            Loading resources…
          </div>
        ) : grouped.length > 0 ? (
          <div className="space-y-3">
            {grouped.map(([provider, items]) => (
              <div key={provider} className="rounded-lg border border-white/5 bg-steam-dark p-3">
                <p className="mb-2 text-xs font-semibold text-steam-blue">{provider}</p>
                <div className="space-y-2">
                  {items.map((d, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-3 rounded-md bg-steam-bg p-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-white" title={d.title}>
                          {d.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/40">
                          {d.fileSize ? `${d.fileSize} · ` : ''}
                          {d.uploadDate ? new Date(d.uploadDate).toLocaleDateString() : 'date unknown'}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {d.uris.map((u, j) => (
                          <a
                            key={j}
                            href={u}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="rounded bg-steam-accent/20 px-2 py-1 text-[11px] font-semibold text-steam-blue transition hover:bg-steam-accent/30"
                          >
                            Open Link
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-white/5 bg-steam-dark p-4 text-center">
            {error ? (
              <>
                <AlertTriangle className="mx-auto mb-2 h-5 w-5 text-amber-400/70" />
                <p className="text-xs text-white/40">{error}</p>
              </>
            ) : (
              <p className="text-xs text-white/40">
                No links in your configured resources match this title.
              </p>
            )}
          </div>
        )}

        {enabledCount > 0 && grouped.length > 0 && (
          <p className="text-[11px] text-white/30">
            Resource links are provided by your configured sources. You are solely responsible for
            their content.
          </p>
        )}
      </div>
    </section>
  )
}
