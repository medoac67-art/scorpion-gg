import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, X, ArrowRight } from 'lucide-react'

const DISMISS_KEY = 'sgg_gta6_promo_dismissed_v72'

export default function Gta6PromoBanner() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) !== '1') {
        const t = setTimeout(() => setOpen(true), 450)
        return () => clearTimeout(t)
      }
    } catch {
      setOpen(true)
    }
  }, [])

  const close = () => {
    setOpen(false)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // ignore storage errors
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      role="dialog"
      aria-modal="true"
      aria-label="GTA VI Promo"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[#ff2ea6]/50 bg-[#0d0614] shadow-[0_0_55px_rgba(255,46,166,0.35)]">
        {/* Close button */}
        <button
          type="button"
          onClick={close}
          aria-label="Close announcement"
          className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white/80 backdrop-blur transition hover:border-[#ff2ea6] hover:bg-[#ff2ea6]/25 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Hero image with Vice City sunset gradient overlay */}
        <div className="relative h-64 w-full overflow-hidden sm:h-72">
          <img
            src="/games/gta6/hero.jpg"
            alt="Grand Theft Auto VI"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0614] via-[#0d0614]/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#ff2ea6]/20 via-transparent to-[#00e5ff]/20" />

          <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#00e5ff]/50 bg-black/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#00e5ff] backdrop-blur">
              Free Repack
            </span>
            <span className="rounded-full border border-[#ff9e44]/50 bg-black/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffd18a] backdrop-blur">
              FitGirl Repacks · 147.4 GB
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 pt-3 text-center">
          <h2
            className="text-3xl leading-tight sm:text-4xl"
            style={{
              fontFamily: "'Pacifico', cursive",
              background: 'linear-gradient(90deg, #ff2ea6 0%, #ff9e44 52%, #00e5ff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 18px rgba(255,46,166,0.55))',
            }}
          >
            GTA VI is available for free
          </h2>

          <p
            className="mt-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#f4d8ef]/80"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Original Size: 208.6 GB · Archive: 147.4 GB · Rockstar Games
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/games/gta6/gta6-fitgirl-repacks.torrent"
              download="gta6-fitgirl-repacks.torrent"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff2ea6] via-[#ff6a88] to-[#ff9e44] px-6 py-3 text-xs font-extrabold uppercase tracking-wide text-white shadow-[0_0_24px_rgba(255,46,166,0.45)] transition hover:scale-[1.02] hover:brightness-110"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              <Download className="h-4 w-4" />
              Download .torrent For Free
            </a>

            <Link
              to="/games/9990001"
              onClick={close}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00e5ff]/45 bg-[#00e5ff]/10 px-5 py-3 text-xs font-bold text-[#aef4ff] transition hover:bg-[#00e5ff]/20 hover:text-white"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              View Game
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
