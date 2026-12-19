import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Plus,
  Upload,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  LoaderCircle,
  Search,
  Magnet,
  Download,
  Copy,
  Check,
} from 'lucide-react'
import { useSettings } from '../store/useSettings'
import {
  fetchAllResources,
  fetchProvider,
  getProviderStatus,
  removeProviderAndCache,
  saveLocalResourceFile,
  type ProviderStatus,
  type ResourceDownload,
} from '../lib/resources'

export default function SourcesPage() {
  const providers = useSettings((s) => s.resources.providers)
  const addProvider = useSettings((s) => s.addProvider)
  const updateProvider = useSettings((s) => s.updateProvider)

  const [newLabel, setNewLabel] = useState('')
  const [newUrl, setNewUrl] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [statuses, setStatuses] = useState<Record<string, ProviderStatus>>({})
  const [allDownloads, setAllDownloads] = useState<ResourceDownload[]>([])
  const [searchQ, setSearchQ] = useState('')
  const [copiedUri, setCopiedUri] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const refreshAll = async (force = false) => {
    const res = await fetchAllResources(force)
    setAllDownloads(res.downloads)
    const next: Record<string, ProviderStatus> = {}
    for (const s of res.statuses) next[s.providerId] = s
    setStatuses(next)
  }

  useEffect(() => {
    void refreshAll(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers.length])

  const filteredDownloads = useMemo(() => {
    const q = searchQ.trim().toLowerCase()
    if (!q) return allDownloads.slice(0, 30)
    return allDownloads.filter((d) => d.title.toLowerCase().includes(q)).slice(0, 60)
  }, [allDownloads, searchQ])

  const onAddUrl = async () => {
    const raw = newUrl.trim()
    if (!raw) return
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    let label = newLabel.trim()
    if (!label) {
      try {
        label = new URL(url).host
      } catch {
        label = 'Source'
      }
    }
    const id = addProvider({ label, url, enabled: true })
    setNewLabel('')
    setNewUrl('')
    setMsg(`Added ${label}. Fetching…`)
    try {
      const p = useSettings.getState().resources.providers.find((x) => x.id === id)
      if (p) {
        const items = await fetchProvider(p, true)
        const st = getProviderStatus(id)
        if (st) setStatuses((prev) => ({ ...prev, [id]: st }))
        setMsg(`✓ Loaded ${items.length.toLocaleString()} entries from ${label}.`)
        await refreshAll(false)
      }
    } catch {
      const st = getProviderStatus(id)
      if (st) setStatuses((prev) => ({ ...prev, [id]: st }))
      setMsg(`Could not reach ${label} remotely. Try uploading its .json file below.`)
    }
  }

  const onUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    const notes: string[] = []
    for (const file of Array.from(files)) {
      try {
        const res = await saveLocalResourceFile(file)
        notes.push(`✓ ${res.label} (${res.count.toLocaleString()})`)
      } catch (err) {
        notes.push(`✗ ${file.name}: ${err instanceof Error ? err.message : 'failed'}`)
      }
    }
    setMsg(notes.join(' · '))
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
    await refreshAll(false)
  }

  const copyUri = async (u: string) => {
    try {
      await navigator.clipboard.writeText(u)
      setCopiedUri(u)
      setTimeout(() => setCopiedUri(null), 1500)
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Download Sources</h2>
          <p className="text-xs text-white/45">
            {allDownloads.length.toLocaleString()} entries indexed across {providers.filter((p) => p.enabled).length} active source(s)
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshAll(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#111113] hover:bg-white/90"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Sync all
        </button>
      </div>

      {msg && (
        <div className="rounded-lg border border-white/10 bg-[#1c1c1f] px-3.5 py-2.5 text-xs text-white/80">
          {msg}
        </div>
      )}

      {/* Add URL + Local Upload side by side */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#1c1c1f] p-4">
          <p className="text-xs font-semibold text-white">Add Source URL</p>
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Label (e.g. FitGirl)"
            className="w-full rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-xs text-white outline-none focus:border-white/30"
          />
          <input
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="https://example.com/sources/fitgirl.json"
            className="w-full rounded-lg border border-white/10 bg-[#111113] px-3 py-2 text-xs text-white outline-none focus:border-white/30"
          />
          <button
            type="button"
            onClick={() => void onAddUrl()}
            disabled={!newUrl.trim()}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-white py-2 text-xs font-bold text-[#111113] transition hover:bg-white/90 disabled:opacity-30"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Source
          </button>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#1c1c1f] p-5 text-center">
          <Upload className="mb-2 h-6 w-6 text-white/70" />
          <p className="text-xs font-semibold text-white">Upload Local .json File(s)</p>
          <p className="mt-1 text-[11px] text-white/45">
            Instant zero-CORS loading for FitGirl, DODI, SteamRip, OnlineFix JSON files
          </p>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            multiple
            className="hidden"
            onChange={(e) => void onUpload(e.target.files)}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="mt-3 rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            {uploading ? 'Importing…' : 'Choose JSON file(s)'}
          </button>
        </div>
      </div>

      {/* Configured Sources List */}
      {providers.length > 0 && (
        <div className="space-y-2">
          {providers.map((p) => {
            const st = statuses[p.id]
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#1c1c1f] px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-white">{p.label}</p>
                    {st?.status === 'ok' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" />
                        {st.count.toLocaleString()} ({st.via})
                      </span>
                    )}
                    {st?.status === 'loading' && (
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin text-white/60" />
                    )}
                    {st?.status === 'error' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
                        <AlertTriangle className="h-3 w-3" />
                        Failed
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-white/40">{p.url}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateProvider(p.id, { enabled: !p.enabled })}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      p.enabled ? 'bg-white text-[#111113]' : 'bg-white/10 text-white/45'
                    }`}
                  >
                    {p.enabled ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeProviderAndCache(p.id).then(() => refreshAll(false))}
                    className="rounded-md p-1.5 text-white/45 hover:bg-red-500/15 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Search directly inside loaded feeds */}
      {allDownloads.length > 0 && (
        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#1c1c1f] p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={`Search inside ${allDownloads.length.toLocaleString()} indexed downloads…`}
              className="w-full rounded-lg border border-white/10 bg-[#111113] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-white/30"
            />
          </div>
          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {filteredDownloads.map((d, idx) => (
              <div
                key={`${d.providerId}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#17171a] px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-white">{d.title}</p>
                  <p className="text-[10px] text-white/40">
                    {d.provider}
                    {d.fileSize ? ` · ${d.fileSize}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {d.uris.slice(0, 2).map((u, j) => {
                    const isMagnet = u.startsWith('magnet:')
                    return (
                      <div key={j} className="flex items-center gap-1">
                        <a
                          href={u}
                          target={isMagnet ? undefined : '_blank'}
                          rel={isMagnet ? undefined : 'noopener noreferrer nofollow'}
                          className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-1 text-[10px] font-semibold text-white hover:bg-white/20"
                        >
                          {isMagnet ? <Magnet className="h-3 w-3" /> : <Download className="h-3 w-3" />}
                          {isMagnet ? 'Magnet' : 'Link'}
                        </a>
                        <button
                          type="button"
                          onClick={() => void copyUri(u)}
                          className="rounded bg-white/5 p-1 text-white/50 hover:bg-white/15 hover:text-white"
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
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
