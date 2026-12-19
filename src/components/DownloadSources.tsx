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
  formatBytes,
  identifyHost,
  resolveDirectDownload,
  triggerDirectDownload,
  type ResolveResult,
} from '../lib/linkResolver'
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
  Zap,
  CheckCircle2,
  ClipboardList,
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

  // Direct link resolver state keyed by original URL
  const [resolving, setResolving] = useState<Record<string, boolean>>({})
  const [resolved, setResolved] = useState<Record<string, ResolveResult>>({})
  const [batchProgress, setBatchProgress] = useState<Record<string, { done: number; total: number }>>({})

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

  const copyLink = async (uri: string, keyOverride?: string) => {
    try {
      await navigator.clipboard.writeText(uri)
      const token = keyOverride ?? uri
      setCopiedUri(token)
      setTimeout(() => setCopiedUri((prev) => (prev === token ? null : prev)), 1500)
    } catch {
      // ignore clipboard restrictions
    }
  }

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleDirectClick = async (rawUrl: string) => {
    const info = identifyHost(rawUrl)
    if (info.mode === 'magnet') {
      window.location.href = rawUrl
      return
    }
    if (info.mode === 'direct') {
      triggerDirectDownload(rawUrl)
      return
    }

    // Reuse cached direct file result when it has a single file
    const existing = resolved[rawUrl]
    if (existing?.ok && existing.direct && existing.files?.length === 1) {
      triggerDirectDownload(existing.files[0].url, existing.files[0].name)
      return
    }

    setResolving((prev) => ({ ...prev, [rawUrl]: true }))
    try {
      const result = await resolveDirectDownload(rawUrl)
      setResolved((prev) => ({ ...prev, [rawUrl]: result }))

      if (result.ok && result.direct && result.files?.length === 1) {
        triggerDirectDownload(result.files[0].url, result.files[0].name)
      }
    } finally {
      setResolving((prev) => ({ ...prev, [rawUrl]: false }))
    }
  }

  const handleResolveGroup = async (groupKey: string, links: string[]) => {
    const targets = links.filter((u) => !resolved[u]?.direct)
    if (targets.length === 0) return

    setExpandedGroups((prev) => ({ ...prev, [groupKey]: true }))
    setBatchProgress((prev) => ({ ...prev, [groupKey]: { done: 0, total: targets.length } }))

    let done = 0
    const batchSize = 3
    for (let i = 0; i < targets.length; i += batchSize) {
      const slice = targets.slice(i, i + batchSize)
      await Promise.all(
        slice.map(async (u) => {
          setResolving((prev) => ({ ...prev, [u]: true }))
          try {
            const res = await resolveDirectDownload(u)
            setResolved((prev) => ({ ...prev, [u]: res }))
          } finally {
            setResolving((prev) => ({ ...prev, [u]: false }))
            done += 1
            setBatchProgress((prev) => ({
              ...prev,
              [groupKey]: { done, total: targets.length },
            }))
          }
        }),
      )
    }

    setTimeout(() => {
      setBatchProgress((prev) => {
        const next = { ...prev }
        delete next[groupKey]
        return next
      })
    }, 1800)
  }

  const getDirectLinksForGroup = (links: string[]): string[] => {
    const out: string[] = []
    for (const u of links) {
      const r = resolved[u]
      if (r?.ok && r.direct && r.files?.length) {
        for (const f of r.files) out.push(f.url)
      }
    }
    return out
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
        {!game.is_custom && (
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
        )}

        {/* Built-in custom downloads (e.g. featured repack entries) */}
        {game.custom_downloads && game.custom_downloads.length > 0 && (
          <div className="space-y-2.5">
            {game.custom_downloads.map((cd, idx) => (
              <div
                key={`custom-${idx}`}
                className="rounded-lg border border-emerald-500/25 bg-[#121212] p-3.5"
              >
                <p className="mb-2 text-xs font-semibold text-emerald-300">
                  {cd.provider}
                </p>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-white">{cd.title}</p>
                    <p className="mt-0.5 text-[11px] text-white/55">
                      {cd.fileSize ? cd.fileSize : ''}
                      {cd.sizeNote ? ` · ${cd.sizeNote}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {cd.uris.map((u, uIdx) => (
                      <div key={uIdx} className="flex items-center gap-1">
                        <a
                          href={u}
                          download={u.startsWith('/') ? u.split('/').pop() : undefined}
                          target={u.startsWith('/') ? undefined : '_blank'}
                          rel={u.startsWith('/') ? undefined : 'noopener noreferrer nofollow'}
                          className="inline-flex items-center gap-1.5 rounded bg-emerald-500/20 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-500/35"
                        >
                          <Download className="h-3.5 w-3.5" />
                          {u.toLowerCase().endsWith('.torrent') ? 'Download .torrent For Free' : 'Download'}
                        </a>
                        <button
                          type="button"
                          onClick={() => void copyLink(u, `cd-${idx}-${uIdx}`)}
                          className="rounded bg-white/5 p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white"
                          title="Copy link"
                        >
                          {copiedUri === `cd-${idx}-${uIdx}` ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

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

        {game.is_custom && game.custom_downloads?.length ? null : enabledProviders.length === 0 ? (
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
                            const info = identifyHost(u)
                            const isMagnet = info.mode === 'magnet'
                            const isBusy = Boolean(resolving[u])
                            const res = resolved[u]
                            const isResolvedDirect = Boolean(res?.ok && res.direct && res.files?.length)

                            return (
                              <div key={j} className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDirectClick(u)}
                                  title={
                                    isMagnet
                                      ? 'Open Magnet link'
                                      : isResolvedDirect
                                        ? 'Start direct download'
                                        : info.mode === 'auto'
                                          ? `Resolve direct link from ${info.name}`
                                          : `Try resolving ${info.name} link`
                                  }
                                  className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-60 ${
                                    isResolvedDirect
                                      ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                                      : 'bg-steam-accent/20 text-steam-blue hover:bg-steam-accent/35'
                                  }`}
                                >
                                  {isBusy ? (
                                    <LoaderCircle className="h-3 w-3 animate-spin" />
                                  ) : isMagnet ? (
                                    <Magnet className="h-3 w-3" />
                                  ) : isResolvedDirect ? (
                                    <CheckCircle2 className="h-3 w-3" />
                                  ) : info.mode === 'auto' ? (
                                    <Zap className="h-3 w-3" />
                                  ) : (
                                    <Download className="h-3 w-3" />
                                  )}
                                  <span>
                                    {isBusy
                                      ? 'Resolving…'
                                      : isMagnet
                                        ? d.uris.length > 1
                                          ? `Magnet ${j + 1}`
                                          : 'Magnet'
                                        : isResolvedDirect
                                          ? `Direct · ${info.name}`
                                          : info.name}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void copyLink(
                                      isResolvedDirect && res?.files?.[0]?.url
                                        ? res.files[0].url
                                        : u,
                                      u,
                                    )
                                  }
                                  className="rounded bg-white/5 p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
                                  title={isResolvedDirect ? 'Copy direct link' : 'Copy link'}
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

                      {/* Resolved direct files & fallback messages for main URIs */}
                      {d.uris.some((u) => resolved[u]) && (
                        <div className="mt-2.5 space-y-1.5 border-t border-white/5 pt-2">
                          {d.uris.map((u, j) => {
                            const r = resolved[u]
                            if (!r) return null

                            if (r.ok && r.direct && r.files && r.files.length > 0) {
                              return (
                                <div
                                  key={`res-${j}`}
                                  className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-2 text-[11px]"
                                >
                                  <div className="mb-1 flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-1 font-semibold text-emerald-300">
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                      {r.host} · Direct download ready ({r.files.length}{' '}
                                      {r.files.length === 1 ? 'file' : 'files'})
                                    </span>
                                    {r.files.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void copyLink(
                                            r.files!.map((f) => f.url).join('\n'),
                                            `all-${u}`,
                                          )
                                        }
                                        className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-200 hover:bg-emerald-500/30"
                                      >
                                        {copiedUri === `all-${u}` ? (
                                          <Check className="h-3 w-3" />
                                        ) : (
                                          <ClipboardList className="h-3 w-3" />
                                        )}
                                        Copy all
                                      </button>
                                    )}
                                  </div>
                                  <div className="space-y-1">
                                    {r.files.map((f, fIdx) => (
                                      <div
                                        key={fIdx}
                                        className="flex items-center justify-between gap-2 rounded bg-black/25 px-2 py-1"
                                      >
                                        <span className="min-w-0 flex-1 truncate text-white/80">
                                          {f.name || `File ${fIdx + 1}`}
                                          {f.sizeLabel
                                            ? ` · ${f.sizeLabel}`
                                            : formatBytes(f.size)
                                              ? ` · ${formatBytes(f.size)}`
                                              : ''}
                                        </span>
                                        <div className="flex shrink-0 items-center gap-1">
                                          <button
                                            type="button"
                                            onClick={() => triggerDirectDownload(f.url, f.name)}
                                            className="inline-flex items-center gap-1 rounded bg-emerald-500/25 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/40"
                                          >
                                            <Download className="h-2.5 w-2.5" />
                                            Download
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => void copyLink(f.url, f.url)}
                                            className="rounded bg-white/10 p-1 text-white/60 hover:text-white"
                                            title="Copy direct URL"
                                          >
                                            {copiedUri === f.url ? (
                                              <Check className="h-2.5 w-2.5 text-emerald-300" />
                                            ) : (
                                              <Copy className="h-2.5 w-2.5" />
                                            )}
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )
                            }

                            return (
                              <div
                                key={`res-${j}`}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-500/20 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-200"
                              >
                                <span className="min-w-0 flex-1">
                                  <strong className="font-semibold">{r.host}:</strong>{' '}
                                  {r.reason || 'Could not extract a direct link automatically.'}
                                </span>
                                <a
                                  href={r.fallbackUrl}
                                  target="_blank"
                                  rel="noopener noreferrer nofollow"
                                  className="inline-flex shrink-0 items-center gap-1 rounded bg-amber-500/25 px-2 py-1 text-[10px] font-semibold text-amber-100 hover:bg-amber-500/40"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  Open host page
                                </a>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      {/* Direct mirror groups (e.g. FitGirl uriGroups) */}
                      {d.uriGroups && d.uriGroups.length > 0 && (
                        <div className="mt-2.5 space-y-1.5 border-t border-white/5 pt-2">
                          {d.uriGroups.map((grp, gIdx) => {
                            const key = `${d.providerId}-${i}-${gIdx}`
                            const open = Boolean(expandedGroups[key])
                            const progress = batchProgress[key]
                            const directLinks = getDirectLinksForGroup(grp.links)

                            return (
                              <div key={key} className="rounded bg-black/20 px-2.5 py-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => toggleGroup(key)}
                                    className="flex items-center gap-1.5 text-[11px] font-medium text-white/70 hover:text-white"
                                  >
                                    {open ? (
                                      <ChevronUp className="h-3.5 w-3.5" />
                                    ) : (
                                      <ChevronDown className="h-3.5 w-3.5" />
                                    )}
                                    <span>
                                      Direct Mirrors · {grp.host} ({grp.links.length} part
                                      {grp.links.length > 1 ? 's' : ''})
                                    </span>
                                  </button>

                                  <div className="flex items-center gap-1.5">
                                    {directLinks.length > 0 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void copyLink(directLinks.join('\n'), `grp-copy-${key}`)
                                        }
                                        className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-200 hover:bg-emerald-500/30"
                                      >
                                        {copiedUri === `grp-copy-${key}` ? (
                                          <Check className="h-2.5 w-2.5" />
                                        ) : (
                                          <ClipboardList className="h-2.5 w-2.5" />
                                        )}
                                        Copy {directLinks.length} direct
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      disabled={Boolean(progress)}
                                      onClick={() => void handleResolveGroup(key, grp.links)}
                                      className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[10px] font-medium text-steam-blue hover:bg-white/20 disabled:opacity-50"
                                    >
                                      {progress ? (
                                        <>
                                          <LoaderCircle className="h-2.5 w-2.5 animate-spin" />
                                          {progress.done}/{progress.total}
                                        </>
                                      ) : (
                                        <>
                                          <Zap className="h-2.5 w-2.5" />
                                          Resolve all
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </div>

                                {open && (
                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    {grp.links.map((link, lIdx) => {
                                      const busy = Boolean(resolving[link])
                                      const r = resolved[link]
                                      const ok = Boolean(r?.ok && r.direct && r.files?.length)
                                      const failed = Boolean(r && !r.ok)

                                      return (
                                        <button
                                          key={lIdx}
                                          type="button"
                                          disabled={busy}
                                          onClick={() =>
                                            failed
                                              ? window.open(link, '_blank', 'noopener,noreferrer')
                                              : void handleDirectClick(link)
                                          }
                                          title={
                                            ok
                                              ? 'Direct download ready — click to download'
                                              : failed
                                                ? r?.reason || 'Open host page'
                                                : 'Resolve direct download link'
                                          }
                                          className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-medium transition ${
                                            ok
                                              ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/35'
                                              : failed
                                                ? 'bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                                                : 'bg-white/10 text-steam-blue hover:bg-white/20'
                                          }`}
                                        >
                                          {busy ? (
                                            <LoaderCircle className="h-2.5 w-2.5 animate-spin" />
                                          ) : ok ? (
                                            <CheckCircle2 className="h-2.5 w-2.5" />
                                          ) : failed ? (
                                            <ExternalLink className="h-2.5 w-2.5" />
                                          ) : null}
                                          Part {lIdx + 1}
                                        </button>
                                      )
                                    })}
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
