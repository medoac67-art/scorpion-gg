import { useEffect, useState } from 'react'
import { Routes, Route, useLocation, Link } from 'react-router-dom'
import Header from './components/Header'
import AnnouncementBar from './components/AnnouncementBar'
import CommandPalette from './components/CommandPalette'
import OnboardingTour from './components/OnboardingTour'
import ShortcutsModal from './components/ShortcutsModal'
import BackToTop from './components/BackToTop'
import HomePage from './pages/HomePage'
import GameDetailPage from './pages/GameDetailPage'
import WishlistPage from './pages/WishlistPage'
import ChangelogPage from './pages/ChangelogPage'
import AboutPage from './pages/AboutPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'
import { watchAndRemoveNetlifyBadge } from './lib/cleanup'
import { getThemeIcon } from './lib/themeIcons'
import { isRtlLang, useT } from './lib/i18n'
import { useSettings } from './store/useSettings'

export default function App() {
  const site = useSettings((s) => s.site)
  const display = useSettings((s) => s.display)
  const location = useLocation()
  const t = useT(site.language)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [tourForceOpen, setTourForceOpen] = useState(false)

  useEffect(() => {
    return watchAndRemoveNetlifyBadge()
  }, [])

  // Global keyboard shortcuts: Ctrl+K, /, ?, Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setPaletteOpen(false)
        setShortcutsOpen(false)
      } else if (!typing && e.key === '?') {
        e.preventDefault()
        setShortcutsOpen((v) => !v)
      } else if (!typing && e.key === '/') {
        const searchEl = document.querySelector<HTMLInputElement>('header input[type="text"], header input:not([type])')
        if (searchEl) {
          e.preventDefault()
          searchEl.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const theme = site.theme || 'default'
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('data-mode', site.colorMode || 'dark')
    document.documentElement.setAttribute('data-style', site.uiThemeStyle || 'default')
    const iconHref = getThemeIcon(theme)
    const favicon = document.querySelector<HTMLLinkElement>('#favicon')
    if (favicon) favicon.href = iconHref
    const appleIcon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]')
    if (appleIcon) appleIcon.href = iconHref
  }, [site.theme, site.colorMode, site.uiThemeStyle])

  useEffect(() => {
    document.documentElement.setAttribute('data-animations', (display.animations ?? true) ? 'true' : 'false')
    document.documentElement.setAttribute('data-focus', (display.focusMode ?? false) ? 'true' : 'false')
    document.documentElement.setAttribute('data-scale', display.uiScale || 'md')
    document.documentElement.setAttribute('data-bg', display.bgEffect || 'glow')
  }, [display.animations, display.focusMode, display.uiScale, display.bgEffect])

  useEffect(() => {
    const lang = site.language || 'en-US'
    document.documentElement.lang = lang
    document.documentElement.dir = isRtlLang(lang) ? 'rtl' : 'ltr'
  }, [site.language])

  useEffect(() => {
    document.title = site.siteTitle.trim() || 'Scorpion GG'
    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc && site.description) {
      metaDesc.setAttribute('content', site.description)
    }
  }, [site.siteTitle, site.description])

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar />
      <Header
        onOpenCommand={() => setPaletteOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <OnboardingTour forceOpen={tourForceOpen} onCloseForce={() => setTourForceOpen(false)} />
      <main key={location.pathname} className="page-enter flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/games/:appid" element={<GameDetailPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="/settings"
            element={<SettingsPage onReplayTour={() => setTourForceOpen(true)} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <BackToTop />
      <footer className="no-print border-t border-black/30 px-4 py-4 text-center text-xs text-white/35 transition-opacity">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span>
            {site.siteTitle || 'Scorpion GG'}
            {site.author ? ` · ${t.by} ${site.author}` : ''} · v5.0 · {t.localCatalog}
          </span>
          <Link to="/changelog" className="hover:text-steam-blue">
            {t.changelog}
          </Link>
          <Link to="/about" className="hover:text-steam-blue">
            {t.about}
          </Link>
          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            className="hover:text-steam-blue"
          >
            Shortcuts (?)
          </button>
        </div>
      </footer>
    </div>
  )
}
