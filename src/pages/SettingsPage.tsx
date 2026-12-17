import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ITEMS_PER_PAGE_OPTIONS,
  useSettings,
  type CurrencyCode,
  type SettingsState,
  type ThemeName,
  type UiScale,
} from '../store/useSettings'
import { useCatalog } from '../store/useCatalog'
import {
  clearAllResourceCaches,
  fetchProvider,
  getProviderStatus,
  removeProviderAndCache,
  saveLocalResourceFile,
  type ProviderStatus,
} from '../lib/resources'
import {
  Settings2,
  Info,
  Gamepad2,
  Monitor,
  RotateCcw,
  Link2,
  Plus,
  Trash2,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  LoaderCircle,
} from 'lucide-react'

type SectionKey = 'site' | 'catalog' | 'display' | 'resources'

function SectionCard({
  icon,
  title,
  desc,
  children,
}: {
  icon: React.ReactNode
  title: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-black/30 bg-steam-dark p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-steam-accent/15 text-steam-accent">
          {icon}
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">{title}</h2>
          <p className="text-xs text-white/45">{desc}</p>
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-white/60">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-white/35">{hint}</p>}
    </div>
  )
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium text-white/75">{label}</p>
        {hint && <p className="mt-0.5 text-[11px] text-white/35">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition ${
          checked ? 'bg-steam-accent' : 'bg-white/10'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  )
}

const inputClass =
  'w-full rounded-lg border border-white/10 bg-steam-bg px-3 py-2 text-sm text-white outline-none transition focus:border-steam-blue/60'
const selectClass =
  'rounded-lg border border-white/10 bg-steam-bg px-3 py-2 text-sm text-white outline-none focus:border-steam-blue/60'

export default function SettingsPage() {
  const settings = useSettings()
  const catalogGames = useCatalog((s) => s.games)
  const hydrating = useCatalog((s) => s.hydrating)
  const progressText = useCatalog((s) => s.progressText)
  const syncFullCatalog = useCatalog((s) => s.syncFullCatalog)

  const [params] = useSearchParams()
  const initialTab = params.get('tab')
  const [section, setSection] = useState<SectionKey>(
    initialTab === 'resources' || initialTab === 'catalog' || initialTab === 'display'
      ? initialTab
      : 'site',
  )
  const [saved, setSaved] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newUrl, setNewUrl] = useState('')
  const [resourceMsg, setResourceMsg] = useState<string | null>(null)
  const [providerStatuses, setProviderStatuses] = useState<Record<string, ProviderStatus>>({})
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const next: Record<string, ProviderStatus> = {}
    for (const p of settings.resources.providers) {
      const s = getProviderStatus(p.id)
      if (s) next[p.id] = s
    }
    setProviderStatuses(next)
  }, [settings.resources.providers])

  const TABS: { key: SectionKey; label: string; icon: React.ReactNode }[] = [
    { key: 'site', label: 'Site', icon: <Info className="h-4 w-4" /> },
    { key: 'catalog', label: 'Catalog', icon: <Gamepad2 className="h-4 w-4" /> },
    { key: 'display', label: 'Display', icon: <Monitor className="h-4 w-4" /> },
    { key: 'resources', label: 'Resources', icon: <Link2 className="h-4 w-4" /> },
  ]

  const testProvider = async (id: string) => {
    const provider = useSettings.getState().resources.providers.find((p) => p.id === id)
    if (!provider) return
    setProviderStatuses((prev) => ({
      ...prev,
      [id]: {
        providerId: id,
        label: provider.label,
        url: provider.url,
        status: 'loading',
        count: prev[id]?.count ?? 0,
      },
    }))
    try {
      const entries = await fetchProvider(provider, true)
      const st = getProviderStatus(id)
      setProviderStatuses((prev) => ({
        ...prev,
        [id]: st ?? {
          providerId: id,
          label: provider.label,
          url: provider.url,
          status: 'ok',
          count: entries.length,
        },
      }))
    } catch (err) {
      setProviderStatuses((prev) => ({
        ...prev,
        [id]: {
          providerId: id,
          label: provider.label,
          url: provider.url,
          status: 'error',
          count: 0,
          error: err instanceof Error ? err.message : 'Failed to load',
        },
      }))
    }
  }

  const addProvider = () => {
    const rawUrl = newUrl.trim()
    if (!rawUrl) return
    const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`
    let label = newLabel.trim()
    if (!label) {
      try {
        label = new URL(url).host
      } catch {
        label = 'Custom Resource'
      }
    }
    const id = settings.addProvider({ label, url, enabled: true })
    setNewLabel('')
    setNewUrl('')
    setResourceMsg(`Added “${label}”. Syncing feed…`)
    void testProvider(id)
  }

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    setResourceMsg(null)
    const results: string[] = []
    for (const file of Array.from(files)) {
      try {
        const res = await saveLocalResourceFile(file)
        results.push(`✓ ${res.label}: ${res.count.toLocaleString()} entries`)
        const st = getProviderStatus(res.id)
        if (st) setProviderStatuses((prev) => ({ ...prev, [res.id]: st }))
      } catch (err) {
        results.push(`✗ ${file.name}: ${err instanceof Error ? err.message : 'Invalid JSON'}`)
      }
    }
    setResourceMsg(results.join(' · '))
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings2 className="h-5 w-5 text-steam-blue" />
          <h1 className="text-lg font-bold text-white">Settings · v6</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            settings.reset()
            setSaved(true)
            setTimeout(() => setSaved(false), 1500)
          }}
          className="flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-white/55 transition hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {saved ? 'Reset!' : 'Reset defaults'}
        </button>
      </div>

      <div className="mb-4 flex gap-1 rounded-lg bg-steam-dark p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSection(t.key)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition ${
              section === t.key
                ? 'bg-steam-accent/20 text-steam-blue'
                : 'text-white/45 hover:text-white/80'
            }`}
          >
            {t.icon}
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setSaved(true)
          setTimeout(() => setSaved(false), 1500)
        }}
        className="space-y-4"
      >
        {section === 'site' && (
          <SectionCard
            icon={<Info className="h-5 w-5" />}
            title="Site Settings"
            desc="Identity, currency, theme and interface preferences"
          >
            <Field label="Site Title">
              <input
                className={inputClass}
                value={settings.site.siteTitle}
                onChange={(e) => settings.setSite({ siteTitle: e.target.value })}
              />
            </Field>
            <Field label="Tagline">
              <input
                className={inputClass}
                value={settings.site.tagline}
                onChange={(e) => settings.setSite({ tagline: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Currency">
                <select
                  className={`${selectClass} w-full`}
                  value={settings.site.currency}
                  onChange={(e) =>
                    settings.setSite({ currency: e.target.value as CurrencyCode })
                  }
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="MAD">MAD (Moroccan Dirham)</option>
                </select>
              </Field>
              <Field label="UI Scale">
                <select
                  className={`${selectClass} w-full`}
                  value={settings.site.uiScale}
                  onChange={(e) =>
                    settings.setSite({ uiScale: e.target.value as UiScale })
                  }
                >
                  <option value="sm">Compact</option>
                  <option value="md">Default</option>
                  <option value="lg">Large</option>
                </select>
              </Field>
            </div>
            <Field label="Color Theme">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {(['default', 'ocean', 'crimson', 'forest', 'cyberpunk', 'sunset'] as ThemeName[]).map(
                  (theme) => (
                    <button
                      key={theme}
                      type="button"
                      onClick={() => settings.setSite({ theme })}
                      className={`rounded-lg border px-2 py-2 text-xs font-medium capitalize transition ${
                        settings.site.theme === theme
                          ? 'border-steam-blue bg-steam-accent/15 text-steam-blue'
                          : 'border-white/10 text-white/55 hover:border-white/30'
                      }`}
                    >
                      {theme}
                    </button>
                  ),
                )}
              </div>
            </Field>
            <Toggle
              label="Background subtle glow"
              checked={settings.site.bgGlow}
              onChange={(v) => settings.setSite({ bgGlow: v })}
            />
          </SectionCard>
        )}

        {section === 'catalog' && (
          <SectionCard
            icon={<Gamepad2 className="h-5 w-5" />}
            title="Full Steam Catalog"
            desc="Control pagination size (up to 288 games per page) and live Steam API sync"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-steam-blue/20 bg-steam-blue/5 p-3">
              <div>
                <p className="text-xs font-semibold text-white">
                  {catalogGames.length.toLocaleString()} games indexed
                </p>
                <p className="text-[11px] text-white/50">
                  {progressText || 'Ready to sync full Steam API catalog'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void syncFullCatalog(true)}
                disabled={hydrating}
                className="flex items-center gap-1.5 rounded-lg bg-steam-accent px-3 py-2 text-xs font-semibold text-white transition hover:bg-steam-blue disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${hydrating ? 'animate-spin' : ''}`} />
                {hydrating ? 'Syncing…' : 'Sync All Games'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Default Sort">
                <select
                  className={`${selectClass} w-full`}
                  value={settings.catalog.sortBy}
                  onChange={(e) =>
                    settings.setCatalog({
                      sortBy: e.target.value as SettingsState['catalog']['sortBy'],
                    })
                  }
                >
                  <option value="popular">Most Popular</option>
                  <option value="rating">Top Rated</option>
                  <option value="release">Newest</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </Field>
              <Field label="Items Per Page" hint="Max 288 games per page">
                <select
                  className={`${selectClass} w-full`}
                  value={settings.catalog.itemsPerPage}
                  onChange={(e) =>
                    settings.setCatalog({
                      itemsPerPage: Number(e.target.value),
                    })
                  }
                >
                  {ITEMS_PER_PAGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt} games / page
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field
              label="Optional Steam Web API Key"
              hint="Enables paginated IStoreService/GetAppList/v1 pulls for even faster full-catalog indexing."
            >
              <input
                type="password"
                className={inputClass}
                placeholder="Leave blank to use keyless sync"
                value={settings.catalog.steamApiKey}
                onChange={(e) => settings.setCatalog({ steamApiKey: e.target.value })}
              />
            </Field>

            <Toggle
              label="Auto-load full Steam catalog on visit"
              checked={settings.catalog.autoLoadFullCatalog}
              onChange={(v) => settings.setCatalog({ autoLoadFullCatalog: v })}
            />
            <Toggle
              label="Show Free to Play games"
              checked={settings.catalog.showFreeGames}
              onChange={(v) => settings.setCatalog({ showFreeGames: v })}
            />
            <Toggle
              label="Show Coming Soon titles"
              checked={settings.catalog.showComingSoon}
              onChange={(v) => settings.setCatalog({ showComingSoon: v })}
            />
          </SectionCard>
        )}

        {section === 'display' && (
          <SectionCard
            icon={<Monitor className="h-5 w-5" />}
            title="Display Settings"
            desc="Control what metadata shows on game cards and detail pages"
          >
            <Toggle
              label="Show screenshots on detail pages"
              checked={settings.display.showScreenshots}
              onChange={(v) => settings.setDisplay({ showScreenshots: v })}
            />
            <Toggle
              label="Show PC requirements"
              checked={settings.display.showRequirements}
              onChange={(v) => settings.setDisplay({ showRequirements: v })}
            />
            <Toggle
              label="Show rating badges"
              checked={settings.display.showMetacritic}
              onChange={(v) => settings.setDisplay({ showMetacritic: v })}
            />
            <Toggle
              label="Show review counts"
              checked={settings.display.showRecommendations}
              onChange={(v) => settings.setDisplay({ showRecommendations: v })}
            />
          </SectionCard>
        )}

        {section === 'resources' && (
          <SectionCard
            icon={<Link2 className="h-5 w-5" />}
            title="Download Resources"
            desc="Supports Hydra JSON feeds (uris + uriGroups mirrors) via URL or direct local .json upload."
          >
            {resourceMsg && (
              <div className="rounded-lg border border-steam-blue/25 bg-steam-blue/10 px-3 py-2 text-xs text-steam-blue">
                {resourceMsg}
              </div>
            )}

            {/* Local JSON import */}
            <div className="rounded-lg border border-dashed border-steam-blue/40 bg-steam-blue/5 p-4 text-center">
              <Upload className="mx-auto mb-1.5 h-5 w-5 text-steam-blue" />
              <p className="text-xs font-medium text-white">
                Import local .json feed(s) (Zero CORS, instant)
              </p>
              <p className="mt-0.5 text-[11px] text-white/45">
                Upload fitgirl.json, dodi.json, steamrip.json, onlinefix.json or any custom feed
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                multiple
                className="hidden"
                onChange={(e) => void handleFileUpload(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="mt-3 rounded-lg bg-steam-accent px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-steam-blue disabled:opacity-50"
              >
                {uploading ? 'Importing…' : 'Choose JSON file(s)'}
              </button>
            </div>

            {settings.resources.providers.length > 0 && (
              <div className="space-y-2">
                {settings.resources.providers.map((p) => {
                  const st = providerStatuses[p.id]
                  return (
                    <div
                      key={p.id}
                      className="rounded-lg border border-white/5 bg-steam-bg p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-medium text-white">{p.label}</p>
                            {p.isLocal && (
                              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/60">
                                Local
                              </span>
                            )}
                            {st?.status === 'ok' && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" />
                                {st.count.toLocaleString()} ({st.via})
                              </span>
                            )}
                            {st?.status === 'loading' && (
                              <LoaderCircle className="h-3.5 w-3.5 animate-spin text-steam-blue" />
                            )}
                            {st?.status === 'error' && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-amber-300">
                                <AlertTriangle className="h-3 w-3" />
                                Failed
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-white/40">{p.url}</p>
                          {st?.status === 'error' && st.error && (
                            <p className="mt-1 text-[10px] text-amber-200/80">{st.error}</p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void testProvider(p.id)}
                          className="shrink-0 rounded-md bg-white/5 p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white"
                          title="Sync / Test feed"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => settings.updateProvider(p.id, { enabled: !p.enabled })}
                          className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium transition ${
                            p.enabled
                              ? 'bg-steam-accent/20 text-steam-blue'
                              : 'bg-white/5 text-white/35'
                          }`}
                        >
                          {p.enabled ? 'On' : 'Off'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void removeProviderAndCache(p.id)}
                          className="shrink-0 rounded-md p-1.5 text-white/40 transition hover:bg-red-500/10 hover:text-red-400"
                          title="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
                <button
                  type="button"
                  onClick={() => {
                    void clearAllResourceCaches().then(() => {
                      setProviderStatuses({})
                      setResourceMsg('Cleared cached resource feeds.')
                    })
                  }}
                  className="text-xs text-white/40 hover:text-white/70"
                >
                  Clear resource cache
                </button>
              </div>
            )}

            <div className="space-y-2 rounded-lg border border-white/5 bg-steam-bg p-3">
              <p className="text-xs font-medium text-white/60">Add remote JSON URL</p>
              <input
                className={inputClass}
                placeholder="Label (e.g. FitGirl)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <input
                className={inputClass}
                placeholder="https://example.com/sources/fitgirl.json"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                inputMode="url"
              />
              <button
                type="button"
                onClick={addProvider}
                disabled={!newUrl.trim()}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-steam-accent px-3 py-2 text-sm font-semibold text-white transition hover:bg-steam-blue disabled:opacity-30"
              >
                <Plus className="h-4 w-4" />
                Add & Test Resource
              </button>
            </div>
          </SectionCard>
        )}

        <div className="flex items-center justify-between pt-1">
          <Link to="/" className="text-xs text-white/35 transition hover:text-white/70">
            ← Back to store
          </Link>
          <button
            type="submit"
            className="rounded-lg bg-steam-accent px-5 py-2 text-sm font-semibold text-white transition hover:bg-steam-blue"
          >
            {saved ? 'Saved ✓' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
