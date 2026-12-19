import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Gta6PromoBanner from './components/Gta6PromoBanner'
import HomePage from './pages/HomePage'
import CataloguePage from './pages/CataloguePage'
import SourcesPage from './pages/SourcesPage'
import GameDetailPage from './pages/GameDetailPage'
import WishlistPage from './pages/WishlistPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'
import { watchAndRemoveNetlifyBadge } from './lib/cleanup'
import { useCatalog } from './store/useCatalog'
import { useSettings } from './store/useSettings'

export default function App() {
  const initCatalog = useCatalog((s) => s.initCatalog)
  const uiScale = useSettings((s) => s.site.uiScale)
  const siteTitle = useSettings((s) => s.site.siteTitle) || 'Scorpion GG'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    void initCatalog()
    return watchAndRemoveNetlifyBadge()
  }, [initCatalog])

  useEffect(() => {
    document.title = `${siteTitle} · v7.2`
  }, [siteTitle])

  const scaleClass = uiScale === 'sm' ? 'text-[14px]' : uiScale === 'lg' ? 'text-[16px]' : 'text-[15px]'

  return (
    <div className={`flex min-h-screen bg-[#17171a] text-[#e4e4e7] ${scaleClass}`}>
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalogue" element={<CataloguePage />} />
            <Route path="/sources" element={<SourcesPage />} />
            <Route path="/games/:appid" element={<GameDetailPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
      <Gta6PromoBanner />
    </div>
  )
}
