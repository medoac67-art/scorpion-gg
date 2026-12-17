import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { SteamGame } from '../types/steam'
import { useSettings } from '../store/useSettings'
import {
  fetchAllResources,
  matchDownloads,
  type ResourceDownload,
} from '../lib/resources'
import {
  Download,
  LoaderCircle,
  AlertTriangle,
  Database,
  RefreshCw,
} from 'lucide-react'

export default function DownloadSources({ game }: { game: SteamGame }) {
  const providers = useSettings((s) => s.resources.providers)
  const enabledCount = providers.filter((p) => p.enabled).length

  const [downloads, setDownloads] = useState<ResourceDownload[]>([])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [totalEntries, setTotalEntries] = useState(0)

  const load = useCallback(
    (force = false) => {
      if (enabledCount === 0) {
        setDownloads([])
        setLoading(false)
        setErrors([])
        setTotalEntries(0)
        return
      }
      setLoading(true)
      fetchAllResources(force)
        .then((res) => {
          setDownloads(matchDownloads(game, res.items))
          setErrors(res.errors)
          setTotalEntries(res.totalEntries)
        })
        .catch(() => {
          setErrors(['Could not load resource feeds.'])
        })
        .finally(() => {
          setLoading(false)
        })
    },
    [game, enabledCount],
  )

  useEffect(() => {
    load(false)
  }, [load, providers])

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
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white/70">
          <Download className="h-4 w-4 text-steam-blue" />
          Download
        </h2>
        {enabledCount > 0 && (
          <button
            type="button"
            onClick={() => load(true)}
            disabled={loading}
            className="flex items-center gap-1 rounded-md border border-white/10 bg-steam-dark px-2.5 py-1 text-[11px] text-white/60 transition hover:border-steam-blue/50 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        )}
      </div>

      <div className="space-y-3">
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
        ) : (
          <>
            {errors.length > 0 && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Some resource feeds failed to load
                </div>
                <ul className="mt-1 list-disc space-y-0.5 ps-5 text-[11px] text-amber-100/80">
                  {errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {grouped.length > 0 ? (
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
                                className="flex items-center gap-1 rounded bg-steam-accent px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-steam-blue"
                              >
                                <Download className="h-3 w-3" />
                                Download{d.uris.length > 1 ? ` ${j + 1}` : ''}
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
                <p className="text-xs text-white/45">
                  No links in your configured resources ({totalEntries.toLocaleString()} entries checked) match this title.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
