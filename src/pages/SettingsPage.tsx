import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../store/useSettings'
import type { IconPack, SettingsState, UiThemeStyle } from '../store/useSettings'
import { useLibrary } from '../store/useLibrary'
import type { GpuTier } from '../lib/specCheck'
import { getThemeIcon } from '../lib/themeIcons'
import { LANGUAGE_OPTIONS, isRtlLang, useT } from '../lib/i18n'
import BrandIcon from '../components/BrandIcon'
import { playThemeSound, playToggleSound } from '../lib/soundFx'
import {
  Settings2,
  Info,
  Gamepad2,
  Monitor,
  RotateCcw,
  Link2,
  Plus,
  Trash2,
  Cpu,
  Download,
  Upload,
} from 'lucide-react'

type SectionKey = 'site' | 'catalog' | 'display' | 'pcspecs' | 'resources'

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
          <p className="text-xs text-white/40">{desc}</p>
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
      <label className="mb-1 block text-xs font-medium text-white/50">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-white/30">{hint}</p>}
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
        <p className="text-xs font-medium text-white/70">{label}</p>
        {hint && <p className="mt-0.5 text-[11px] text-white/30">{hint}</p>}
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

export default function SettingsPage({ onReplayTour }: { onReplayTour?: () => void }) {
  const settings = useSettings()
  const library = useLibrary()
  const t = useT(settings.site.language)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [section, setSection] = useState<SectionKey>('site')
  const [saved, setSaved] = useState(false)
  const [resetDone, setResetDone] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newUrl, setNewUrl] = useState('')
  const [urlError, setUrlError] = useState<string | null>(null)
  const [backupMsg, setBackupMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const TABS: { key: SectionKey; label: string; icon: React.ReactNode }[] = [
    { key: 'site', label: 'Site', icon: <Info className="h-4 w-4" /> },
    { key: 'catalog', label: 'Catalog', icon: <Gamepad2 className="h-4 w-4" /> },
    { key: 'display', label: 'Display', icon: <Monitor className="h-4 w-4" /> },
    { key: 'pcspecs', label: t.pcSpecsTab, icon: <Cpu className="h-4 w-4" /> },
    { key: 'resources', label: 'Resources', icon: <Link2 className="h-4 w-4" /> },
  ]

  const addProvider = () => {
    const rawUrl = newUrl.trim()
    if (!rawUrl) return
    setUrlError(null)
    const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`
    let parsed: URL
    try {
      parsed = new URL(url)
      if (!parsed.hostname || !parsed.hostname.includes('.')) {
        setUrlError('Please enter a valid URL (e.g. https://example.com/games.json).')
        return
      }
    } catch {
      setUrlError('Please enter a valid URL (e.g. https://example.com/games.json).')
      return
    }
    const label = newLabel.trim() || parsed.host
    settings.addProvider({ label, url: parsed.toString(), enabled: true })
    setNewLabel('')
    setNewUrl('')
  }

  const exportBackup = () => {
    const payload = {
      app: 'scorpion-gg',
      version: 1,
      settings: {
        site: settings.site,
        catalog: settings.catalog,
        display: settings.display,
        resources: settings.resources,
      },
      library: {
        wishlist: library.wishlist,
        pcSpecs: library.pcSpecs,
      },
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'scorpion-gg-backup.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBackupMsg(null)
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (!parsed || typeof parsed !== 'object') throw new Error('Invalid')
        if (parsed.settings && typeof parsed.settings === 'object') {
          settings.importAll(parsed.settings)
        }
        if (parsed.library && typeof parsed.library === 'object') {
          if (Array.isArray(parsed.library.wishlist)) {
            library.setWishlist(parsed.library.wishlist)
          }
          if (parsed.library.pcSpecs && typeof parsed.library.pcSpecs === 'object') {
            library.setPcSpecs(parsed.library.pcSpecs)
          }
        }
        setBackupMsg({ type: 'ok', text: t.backupImported })
      } catch {
        setBackupMsg({ type: 'err', text: t.backupError })
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = ''
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Settings2 className="h-5 w-5 text-steam-blue" />
          <h1 className="text-lg font-bold text-white">{t.settings}</h1>
        </div>
        <div className="flex items-center gap-2">
          {onReplayTour && (
            <button
              type="button"
              onClick={onReplayTour}
              className="rounded-lg border border-white/10 bg-steam-dark px-3 py-1.5 text-xs font-medium text-steam-blue transition hover:border-steam-blue/50"
            >
              Tour
            </button>
          )}
        <button
          type="button"
          onClick={() => {
            settings.reset()
            setResetDone(true)
            setTimeout(() => setResetDone(false), 1500)
          }}
          className="flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-white/50 transition hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {resetDone ? t.resetDone : t.resetDefaults}
        </button>
        </div>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-lg bg-steam-dark p-1">
        {TABS.map((tItem) => (
          <button
            key={tItem.key}
            type="button"
            onClick={() => setSection(tItem.key)}
            className={`flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-medium transition ${
              section === tItem.key
                ? 'bg-steam-accent/20 text-steam-blue'
                : 'text-white/40 hover:text-white/70'
            }`}
          >
            {tItem.icon}
            <span className="hidden sm:inline">{tItem.label}</span>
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
            desc="Site identity, language, theme and SEO metadata"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={isRtlLang(settings.site.language) ? 'الوضع (Dark / Light)' : 'Appearance Mode'}>
                <div className="grid grid-cols-2 gap-2">
                  {(['dark', 'light'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        settings.setSite({ colorMode: mode })
                        playToggleSound(mode === 'light')
                      }}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize transition ${
                        (settings.site.colorMode ?? 'dark') === mode
                          ? 'border-steam-blue bg-steam-accent/15 text-steam-blue'
                          : 'border-white/10 text-white/50 hover:border-white/30'
                      }`}
                    >
                      {mode === 'dark' ? (isRtlLang(settings.site.language) ? 'داكن' : 'Dark') : (isRtlLang(settings.site.language) ? 'فاتح' : 'Light')}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label={isRtlLang(settings.site.language) ? 'العملة (Currency)' : 'Currency'}>
                <select
                  className={`${selectClass} w-full`}
                  value={settings.site.currency ?? 'USD'}
                  onChange={(e) =>
                    settings.setSite({
                      currency: e.target.value as SettingsState['site']['currency'],
                    })
                  }
                >
                  <option value="USD">USD ($)</option>
                  <option value="MAD">MAD (الدرهم المغربي)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </Field>
            </div>
            <Field label={isRtlLang(settings.site.language) ? 'اللغة واللهجة (22 لغة)' : 'Language & Dialect (22 options)'}>
              <select
                className={`${selectClass} w-full`}
                value={settings.site.language}
                onChange={(e) =>
                  settings.setSite({ language: e.target.value as SettingsState['site']['language'] })
                }
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}{opt.rtl ? ' (RTL)' : ''}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={isRtlLang(settings.site.language) ? 'ستايل الواجهة (UI Theme Style)' : 'UI Theme Style'}>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { key: 'default', label: 'Scorpion Default' },
                    { key: 'steam', label: 'Steam Theme' },
                    { key: 'apple-glass', label: 'Apple Glass UI' },
                  ] as { key: UiThemeStyle; label: string }[]
                ).map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => {
                      settings.setSite({ uiThemeStyle: st.key })
                      playThemeSound()
                    }}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                      (settings.site.uiThemeStyle ?? 'default') === st.key
                        ? 'border-steam-blue bg-steam-accent/15 text-steam-blue'
                        : 'border-white/10 text-white/60 hover:border-white/30'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </Field>

            <Field label={isRtlLang(settings.site.language) ? 'حزمة الأيقونات (Icon Pack)' : 'Icon Pack'}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(
                  [
                    { key: 'default', label: 'Default' },
                    { key: 'lucide', label: 'Lucide' },
                    { key: 'windows', label: 'Windows' },
                    { key: 'mac', label: 'macOS' },
                    { key: 'steamdeck', label: 'Steam Deck' },
                    { key: 'ubuntu', label: 'Ubuntu' },
                  ] as { key: IconPack; label: string }[]
                ).map((pk) => (
                  <button
                    key={pk.key}
                    type="button"
                    onClick={() => {
                      settings.setSite({ iconPack: pk.key })
                      playToggleSound(true)
                    }}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      (settings.site.iconPack ?? 'default') === pk.key
                        ? 'border-steam-blue bg-steam-accent/15 text-steam-blue'
                        : 'border-white/10 text-white/60 hover:border-white/30'
                    }`}
                  >
                    <BrandIcon pack={pk.key} theme={settings.site.theme} size="sm" />
                    {pk.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Site Title" hint="Shown in the header and browser tab">
              <input
                className={inputClass}
                value={settings.site.siteTitle}
                onChange={(e) => settings.setSite({ siteTitle: e.target.value })}
              />
            </Field>
            <Field label="Tagline" hint="Subtitle under the store hero">
              <input
                className={inputClass}
                value={settings.site.tagline}
                onChange={(e) => settings.setSite({ tagline: e.target.value })}
              />
            </Field>
            <Field label="Author">
              <input
                className={inputClass}
                value={settings.site.author}
                onChange={(e) => settings.setSite({ author: e.target.value })}
              />
            </Field>
            <Field label="Description" hint="Used for SEO metadata">
              <textarea
                rows={3}
                className={`${inputClass} resize-none`}
                value={settings.site.description}
                onChange={(e) => settings.setSite({ description: e.target.value })}
              />
            </Field>
            <Field label="Color Theme" hint="Header logo and browser favicon update automatically">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(['default', 'ocean', 'crimson', 'forest', 'cyberpunk', 'gold'] as const).map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    onClick={() => {
                      settings.setSite({ theme })
                      playThemeSound()
                    }}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium capitalize transition ${
                      settings.site.theme === theme
                        ? 'border-steam-blue bg-steam-accent/15 text-steam-blue'
                        : 'border-white/10 text-white/50 hover:border-white/30'
                    }`}
                  >
                    <img
                      src={getThemeIcon(theme)}
                      alt=""
                      className="h-5 w-5 rounded object-cover"
                    />
                    {theme}
                  </button>
                ))}
              </div>
            </Field>
          </SectionCard>
        )}

        {section === 'catalog' && (
          <SectionCard
            icon={<Gamepad2 className="h-5 w-5" />}
            title="Catalog Settings"
            desc="Defaults for browsing the game library"
          >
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
                  <option value="popular">{t.sortPopular}</option>
                  <option value="rating">{t.sortRating}</option>
                  <option value="release">{t.sortRelease}</option>
                  <option value="name">{t.sortName}</option>
                </select>
              </Field>
              <Field label="Default Platform">
                <select
                  className={`${selectClass} w-full`}
                  value={settings.catalog.defaultPlatform}
                  onChange={(e) =>
                    settings.setCatalog({
                      defaultPlatform: e.target.value as SettingsState['catalog']['defaultPlatform'],
                    })
                  }
                >
                  <option value="all">{t.allPlatforms}</option>
                  <option value="windows">Windows</option>
                  <option value="mac">macOS</option>
                  <option value="linux">Linux</option>
                  <option value="free">{t.freeToPlay}</option>
                </select>
              </Field>
            </div>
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
                <option value="24">24</option>
                <option value="48">48</option>
                <option value="72">72</option>
                <option value="96">96</option>
                <option value="144">144</option>
                <option value="192">192</option>
                <option value="288">288</option>
              </select>
            </Field>
            <Field
              label="Minimum Metacritic Score"
              hint="Games below this score are hidden from the catalog"
            >
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={settings.catalog.minMetacritic}
                onChange={(e) => settings.setCatalog({ minMetacritic: Number(e.target.value) })}
                className="w-full accent-steam-blue"
              />
              <p className="mt-1 text-xs text-white/40">≥ {settings.catalog.minMetacritic}</p>
            </Field>
            <Toggle
              label="Show Free to Play games"
              hint="Hide or show free titles in the catalog"
              checked={settings.catalog.showFreeGames}
              onChange={(v) => settings.setCatalog({ showFreeGames: v })}
            />
            <Toggle
              label="Show Coming Soon titles"
              hint="Include unreleased games in listings"
              checked={settings.catalog.showComingSoon}
              onChange={(v) => settings.setCatalog({ showComingSoon: v })}
            />
          </SectionCard>
        )}

        {section === 'display' && (
          <SectionCard
            icon={<Monitor className="h-5 w-5" />}
            title="Display Settings"
            desc="How the game cards and detail pages look"
          >
            <div className="grid grid-cols-3 gap-2">
              {(['grid', 'list', 'compact'] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => settings.setDisplay({ cardView: view })}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize transition ${
                    settings.display.cardView === view
                      ? 'border-steam-blue bg-steam-accent/15 text-steam-blue'
                      : 'border-white/10 text-white/50 hover:border-white/30'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={isRtlLang(settings.site.language) ? 'حجم الواجهة (UI Scale)' : 'UI Scale'}>
                <div className="grid grid-cols-3 gap-2">
                  {(['sm', 'md', 'lg'] as const).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => settings.setDisplay({ uiScale: sc })}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold uppercase transition ${
                        (settings.display.uiScale ?? 'md') === sc
                          ? 'border-steam-blue bg-steam-accent/15 text-steam-blue'
                          : 'border-white/10 text-white/50 hover:border-white/30'
                      }`}
                    >
                      {sc}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label={isRtlLang(settings.site.language) ? 'تأثير الخلفية' : 'Background Effect'}>
                <div className="grid grid-cols-3 gap-2">
                  {(['none', 'glow', 'grid'] as const).map((fx) => (
                    <button
                      key={fx}
                      type="button"
                      onClick={() => settings.setDisplay({ bgEffect: fx })}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold capitalize transition ${
                        (settings.display.bgEffect ?? 'glow') === fx
                          ? 'border-steam-blue bg-steam-accent/15 text-steam-blue'
                          : 'border-white/10 text-white/50 hover:border-white/30'
                      }`}
                    >
                      {fx}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
            <Field label="Image Quality">
              <select
                className={`${selectClass} w-full`}
                value={settings.display.imageQuality}
                onChange={(e) =>
                  settings.setDisplay({
                    imageQuality: e.target.value as SettingsState['display']['imageQuality'],
                  })
                }
              >
                <option value="auto">Auto (browser decides)</option>
                <option value="low">Low bandwidth</option>
                <option value="high">Full resolution</option>
              </select>
            </Field>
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
              label="Show Metacritic score badges"
              checked={settings.display.showMetacritic}
              onChange={(v) => settings.setDisplay({ showMetacritic: v })}
            />
            <Toggle
              label="Show recommendation counts"
              checked={settings.display.showRecommendations}
              onChange={(v) => settings.setDisplay({ showRecommendations: v })}
            />
            <Toggle
              label={isRtlLang(settings.site.language) ? 'المؤثرات الصوتية الخفيفة (Sound FX)' : 'Sound Effects (Sound FX)'}
              hint={isRtlLang(settings.site.language) ? 'أصوات ناعمة عند الضغط على القلب أو تبديل الثيم' : 'Subtle audio chimes on heart clicks and theme switches'}
              checked={settings.display.soundFx ?? true}
              onChange={(v) => {
                settings.setDisplay({ soundFx: v })
                if (v) playToggleSound(true)
              }}
            />
            <Toggle
              label={isRtlLang(settings.site.language) ? 'الحركات الانتقالية الناعمة' : 'Smooth Animations'}
              hint={isRtlLang(settings.site.language) ? 'حركات انتقال خفيفة بين الصفحات والأزرار' : 'Subtle fade and slide transitions between pages'}
              checked={settings.display.animations ?? true}
              onChange={(v) => {
                settings.setDisplay({ animations: v })
                playToggleSound(v)
              }}
            />
            <Toggle
              label={isRtlLang(settings.site.language) ? 'وضع التركيز (Focus Mode)' : 'Focus Mode'}
              hint={isRtlLang(settings.site.language) ? 'يخفي السلايدر والعروض باش يبقا غير البحث والألعاب' : 'Hides the hero slider and deals strip for clean browsing'}
              checked={settings.display.focusMode ?? false}
              onChange={(v) => {
                settings.setDisplay({ focusMode: v })
                playToggleSound(v)
              }}
            />
          </SectionCard>
        )}

        {section === 'pcspecs' && (
          <SectionCard
            icon={<Cpu className="h-5 w-5" />}
            title={t.pcSpecsTab}
            desc={t.pcSpecsDesc}
          >
            <Field label={t.ramLabel}>
              <select
                className={`${selectClass} w-full`}
                value={library.pcSpecs.ramGb}
                onChange={(e) => library.setPcSpecs({ ramGb: Number(e.target.value) })}
              >
                {[4, 6, 8, 12, 16, 32, 64].map((gb) => (
                  <option key={gb} value={gb}>
                    {gb} GB RAM
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.gpuTierLabel}>
              <select
                className={`${selectClass} w-full`}
                value={library.pcSpecs.gpuTier}
                onChange={(e) => library.setPcSpecs({ gpuTier: e.target.value as GpuTier })}
              >
                <option value="low">{t.gpuLow}</option>
                <option value="mid">{t.gpuMid}</option>
                <option value="high">{t.gpuHigh}</option>
                <option value="ultra">{t.gpuUltra}</option>
              </select>
            </Field>
          </SectionCard>
        )}

        {section === 'resources' && (
          <SectionCard
            icon={<Link2 className="h-5 w-5" />}
            title="Resources"
            desc="Add .json file URLs that list game links. You are responsible for the content of these sources."
          >
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200/80">
              These resources are entirely your own responsibility. Add only links you own or are
              authorized to distribute. This app does not host, verify or take ownership of any
              linked content.
            </div>

            {settings.resources.providers.length > 0 && (
              <div className="space-y-2">
                {settings.resources.providers.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 rounded-lg border border-white/5 bg-steam-bg p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{p.label}</p>
                      <p className="truncate text-xs text-white/40">{p.url}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => settings.updateProvider(p.id, { enabled: !p.enabled })}
                      className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium transition ${
                        p.enabled
                          ? 'bg-steam-accent/20 text-steam-blue'
                          : 'bg-white/5 text-white/30'
                      }`}
                    >
                      {p.enabled ? 'On' : 'Off'}
                    </button>
                    <button
                      type="button"
                      onClick={() => settings.removeProvider(p.id)}
                      className="shrink-0 rounded-md p-1.5 text-white/40 transition hover:bg-red-500/10 hover:text-red-400"
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2 rounded-lg border border-white/5 bg-steam-bg p-3">
              <p className="text-xs font-medium text-white/50">Add a new resource</p>
              <input
                className={inputClass}
                placeholder="Label (optional)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <input
                className={inputClass}
                placeholder="https://example.com/games.json"
                value={newUrl}
                onChange={(e) => {
                  setNewUrl(e.target.value)
                  if (urlError) setUrlError(null)
                }}
                inputMode="url"
              />
              {urlError && <p className="text-xs text-red-400">{urlError}</p>}
              <button
                type="button"
                onClick={addProvider}
                disabled={!newUrl.trim()}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-steam-accent px-3 py-2 text-sm font-semibold text-white transition hover:bg-steam-blue disabled:opacity-30"
              >
                <Plus className="h-4 w-4" />
                Add resource
              </button>
            </div>
          </SectionCard>
        )}

        {/* Export / Import Backup */}
        <SectionCard
          icon={<Download className="h-5 w-5" />}
          title={t.backupTitle}
          desc={t.backupDesc}
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportBackup}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-steam-bg px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-steam-blue/50 hover:text-white"
            >
              <Download className="h-4 w-4 text-steam-blue" />
              {t.exportBackup}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-steam-bg px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-steam-blue/50 hover:text-white"
            >
              <Upload className="h-4 w-4 text-steam-blue" />
              {t.importBackup}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={importBackup}
              className="hidden"
            />
          </div>
          {backupMsg && (
            <p
              className={`text-xs ${
                backupMsg.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {backupMsg.text}
            </p>
          )}
        </SectionCard>

        <div className="flex items-center justify-between pt-1">
          <Link to="/" className="text-xs text-white/30 transition hover:text-white/60">
            ← {t.backToStore}
          </Link>
          <button
            type="submit"
            className="rounded-lg bg-steam-accent px-5 py-2 text-sm font-semibold text-white transition hover:bg-steam-blue"
          >
            {saved ? t.saved : t.saveSettings}
          </button>
        </div>
      </form>
    </div>
  )
}
