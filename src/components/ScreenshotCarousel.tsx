import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'

export default function ScreenshotCarousel({ screenshots }: { screenshots: string[] }) {
  const [idx, setIdx] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % screenshots.length)
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + screenshots.length) % screenshots.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxOpen, screenshots.length])

  if (!screenshots.length) return null

  const prev = () => setIdx((i) => (i - 1 + screenshots.length) % screenshots.length)
  const next = () => setIdx((i) => (i + 1) % screenshots.length)

  return (
    <div className="space-y-2">
      <div className="group relative aspect-video overflow-hidden rounded-xl bg-steam-dark">
        <img
          src={screenshots[idx]}
          alt={`Screenshot ${idx + 1}`}
          onClick={() => setLightboxOpen(true)}
          className="h-full w-full cursor-zoom-in object-cover"
        />
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open fullscreen screenshot"
          className="no-print absolute right-2 top-2 rounded-lg bg-black/55 p-1.5 text-white/80 opacity-0 transition hover:bg-black/80 group-hover:opacity-100"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        {screenshots.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous screenshot"
              className="no-print absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white transition hover:bg-black/75"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next screenshot"
              className="no-print absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white transition hover:bg-black/75"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {screenshots.length > 1 && (
        <div className="no-print flex gap-1.5 overflow-x-auto pb-1">
          {screenshots.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setIdx(i)}
              className={`h-12 w-20 shrink-0 overflow-hidden rounded-md border transition ${
                i === idx ? 'border-steam-blue' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={s} alt={`Thumb ${i + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="no-print fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          {screenshots.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  prev()
                }}
                aria-label="Previous"
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  next()
                }}
                aria-label="Next"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <img
            src={screenshots[idx]}
            alt={`Screenshot ${idx + 1} fullscreen`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  )
}
