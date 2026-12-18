import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { SteamGame } from '../types/steam'
import { steamStoreUrl } from '../lib/steamApi'
import { useSettings } from '../store/useSettings'
import {
  fetchAllResources,
  matchDownloads,
  type ProviderStatus,
  type ResourceDownload,
} from '../lib/resources'
import {
  Store,
  Download,
  ExternalLink,
  LoaderCircle,
  AlertTriangle,
  Database,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Magnet,
} from 'lucide-react'

function formatDate(raw?: string): string {
  if (!raw) return 'Date unknown'
  const d = new Date(raw)
  return Number.isNaN(d.getTime()) ? raw : d.toLocaleDateString()
}

export default function DownloadSources({ game }: { game: SteamGame }) {
  const providers = useSettings((s) => s.resources.providers)
  const enabledProviders = useMemo(() => providers.filter((p) => p.enabled), [providers])
  const enabledSignature = useMemo(
    () => enabledProviders.map((p) => `${p.id}:${p.url}`).join('|'),
    [enabledProviders],
  )

  const [downloads, setDownloads] = useState<ResourceDownload[]>([])
  const [statuses, setStatuses] = useState<ProviderStatus[]>([])
  const [failedCount, setFailedCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [copiedUri, setCopiedUri] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})

  const load = async (forceRefresh = false) => {
    if (enabledProviders.length === 0) {
      setDownloads([])
      setStatuses([])
      setFailedCount(0)
      return
    }
    setLoading(true)
    try {
      const result = await fetchAllResources(forceRefresh)
      setStatuses(result.statuses)
      setFailedCount(result.failedCount)
      setDownloads(matchDownloads(game, result.downloads))
    } catch {
      setFailedCount(enabledProviders.length)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.steam_appid, game.name, enabledSignature])

  const grouped = useMemo(() => {
    const map = new Map<string, ResourceDownload[]>()
    for (const d of downloads) {
      const arr = map.get(d.provider) ?? []
      arr.push(d)
      map.set(d.provider, arr)
    }
    return Array.from(map.entries())
  }, [downloads])

  const copyLink = async (uri: string) => {
    try {
      await navigator.clipboard.writeText(uri)
      setCopiedUri(uri)
      setTimeout(() => setCopiedUri(null), 1500)
    } catch {
      // ignore clipboard restrictions
    }
  }

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white/80">
          <Download className="h-4 w-4 text-steam-blue" />
          Download Sources
        </h2>
        {enabledProviders.length > 0 && (
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={loading}
            className="flex items-center gap-1 rounded-md bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            Refresh feeds
          </button>
        )}
      </div>

      <div className="space-y-3">
        <a
          href={steamStoreUrl(game.steam_appid)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg bg-steam-accent px-4 py-3 text-white transition hover:bg-steam-blue"
        >
          <Store className="h-5 w-5" />
          <span className="text-sm font-semibold">Open Store Page</span>
          <ExternalLink className="ml-auto h-4 w-4 opacity-70" />
        </a>

        {/* Provider status summary */}
        {statuses.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {statuses.map((s) => (
              <span
                key={s.providerId}
                title={s.error || `${s.count.toLocaleString()} entries`}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium ${
                  s.status === 'ok'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : s.status === 'error'
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-white/5 text-white/50'
                }`}
              >
                {s.label}:{' '}
                {s.status === 'ok'
                  ? `${s.count.toLocaleString()} (${s.via ?? 'ok'})`
                  : s.status === 'error'
                    ? 'Failed'
                    : 'Loading'}
              </span>
            ))}
          </div>
        )}

        {enabledProviders.length === 0 ? (
          <div className="rounded-lg border border-white/5 bg-steam-dark p-4 text-center">
            <Database className="mx-auto mb-2 h-6 w-6 text-white/20" />
            <p className="text-xs text-white/40">No resource feeds enabled yet.</p>
            <Link
              to="/settings?tab=resources"
              className="mt-2 inline-block text-xs font-medium text-steam-blue hover:underline"
            >
              Add URL or upload JSON in Settings → Resources
            </Link>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-white/5 bg-steam-dark py-5 text-xs text-white/50">
            <LoaderCircle className="h-4 w-4 animate-spin text-steam-blue" />
            Syncing {enabledProviders.length} resource feed{enabledProviders.length > 1 ? 's' : ''}…
          </div>
        ) : grouped.length > 0 ? (
          <div className="space-y-3">
            {failedCount > 0 && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  {failedCount} feed{failedCount > 1 ? 's' : ''} could not be reached remotely. You can upload its `.json` file directly in Settings → Resources.
                </span>
              </div>
            )}

            {grouped.map(([provider, items]) => (
              <div key={provider} className="rounded-lg border border-white/5 bg-steam-dark p-3">
                <p className="mb-2 text-xs font-semibold text-steam-blue">
                  {provider} · {items.length} match{items.length > 1 ? 'es' : ''}
                </p>
                <div className="space-y-2.5">
                  {items.map((d, i) => (
                    <div key={`${d.providerId}-${i}`} className="rounded-md bg-steam-bg p-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-white">{d.title}</p>
                          <p className="mt-0.5 text-[11px] text-white/45">
                            {d.fileSize ? `${d.fileSize} · ` : ''}
                            {formatDate(d.uploadDate)}
                            {d.sizeNote ? ` · ${d.sizeNote}` : ''}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          {d.uris.map((u, j) => {
                            const isMagnet = u.startsWith('magnet:')
                            return (
                              <div key={j} className="flex items-center gap-1">
                                <a
                                  href={u}
                                  target={isMagnet ? undefined : '_blank'}
                                  rel={isMagnet ? undefined : 'noopener noreferrer nofollow'}
                                  className="inline-flex items-center gap-1 rounded bg-steam-accent/20 px-2.5 py-1 text-[11px] font-semibold text-steam-blue transition hover:bg-steam-accent/35"
                                >
                                  {isMagnet ? (
                                    <Magnet className="h-3 w-3" />
                                  ) : (
                                    <Download className="h-3 w-3" />
                                  )}
                                  {isMagnet ? (d.uris.length > 1 ? `Magnet ${j + 1}` : 'Magnet') : (d.uris.length > 1 ? `Link ${j + 1}` : 'Download')}
                                </a>
                                <button
                                  type="button"
                                  onClick={() => void copyLink(u)}
                                  className="rounded bg-white/5 p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
                                  title="Copy link"
                                >
                                  {copiedUri === u ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      {/* Direct mirror groups (e.g. FitGirl uriGroups) */}
                      {d.uriGroups && d.uriGroups.length > 0 && (
                        <div className="mt-2.5 space-y-1.5 border-t border-white/5 pt-2">
                          {d.uriGroups.map((grp, gIdx) => {
                            const key = `${d.providerId}-${i}-${gIdx}`
                            const open = Boolean(expandedGroups[key])
                            return (
                              <div key={key} className="rounded bg-black/20 px-2.5 py-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleGroup(key)}
                                  className="flex w-full items-center justify-between text-[11px] font-medium text-white/70 hover:text-white"
                                >
                                  <span>
                                    Direct Mirrors · {grp.host} ({grp.links.length} part{grp.links.length > 1 ? 's' : ''})
                                  </span>
                                  {open ? (
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  )}
                                </button>
                                {open && (
                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    {grp.links.map((link, lIdx) => (
                                      <a
                                        key={lIdx}
                                        href={link}
                                        target="_blank"
                                        rel="noopener noreferrer nofollow"
                                        className="rounded bg-white/10 px-2 py-1 text-[10px] font-medium text-steam-blue hover:bg-white/20"
                                      >
                                        Part {lIdx + 1}
                                      </a>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-white/5 bg-steam-dark p-4 text-center">
            {failedCount > 0 ? (
              <>
                <AlertTriangle className="mx-auto mb-2 h-5 w-5 text-amber-400/80" />
                <p className="text-xs text-white/60">
                  {failedCount === enabledProviders.length
                    ? 'Resource feeds failed to load via network/CORS.'
                    : 'No matching download links found, and some feeds failed to load.'}
                </p>
                <Link
                  to="/settings?tab=resources"
                  className="mt-2 inline-block text-xs font-medium text-steam-blue hover:underline"
                >
                  Inspect feed status or upload JSON file →
                </Link>
              </>
            ) : (
              <p className="text-xs text-white/40">
                No download links in your enabled resources matched “{game.name}”.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
