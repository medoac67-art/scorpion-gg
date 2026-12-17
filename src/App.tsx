import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import HomePage from './pages/HomePage'
import GameDetailPage from './pages/GameDetailPage'
import WishlistPage from './pages/WishlistPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'
import { watchAndRemoveNetlifyBadge } from './lib/cleanup'
import { useCatalog } from './store/useCatalog'
import { useSettings } from './store/useSettings'

const THEME_ACCENTS: Record<string, string> = {
  default: 'rgba(0, 173, 238, 0.12)',
  ocean: 'rgba(14, 165, 233, 0.14)',
  crimson: 'rgba(244, 63, 94, 0.14)',
  forest: 'rgba(16, 185, 129, 0.14)',
  cyberpunk: 'rgba(168, 85, 247, 0.16)',
  sunset: 'rgba(245, 158, 11, 0.15)',
}

export default function App() {
  const initCatalog = useCatalog((s) => s.initCatalog)
  const theme = useSettings((s) => s.site.theme)
  const bgGlow = useSettings((s) => s.site.bgGlow)
  const uiScale = useSettings((s) => s.site.uiScale)
  const siteTitle = useSettings((s) => s.site.siteTitle) || 'Scorpion GG'

  useEffect(() => {
    void initCatalog()
    return watchAndRemoveNetlifyBadge()
  }, [initCatalog])

  useEffect(() => {
    document.title = `${siteTitle} v6`
  }, [siteTitle])

  const glowColor = THEME_ACCENTS[theme] ?? THEME_ACCENTS.default
  const scaleClass = uiScale === 'sm' ? 'text-[14px]' : uiScale === 'lg' ? 'text-[17px]' : 'text-[15px]'

  return (
    <div
      className={`flex min-h-screen flex-col ${scaleClass}`}
      style={
        bgGlow
          ? {
              backgroundImage: `radial-gradient(ellipse 80% 45% at 50% -10%, ${glowColor}, transparent)`,
            }
          : undefined
      }
    >
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/games/:appid" element={<GameDetailPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="border-t border-black/30 py-4 text-center text-xs text-white/30">
        {siteTitle} · v6
      </footer>
    </div>
  )
}
