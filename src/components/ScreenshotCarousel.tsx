import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function ScreenshotCarousel({ screenshots }: { screenshots: string[] }) {
  const [i, setI] = useState(0)
  if (screenshots.length === 0) return null

  return (
    <div className="relative overflow-hidden rounded-lg bg-steam-dark">
      <div
        className="flex transition-transform duration-300"
        style={{ transform: `translateX(-${i * 100}%)` }}
      >
        {screenshots.map((src, idx) => (
          <div key={idx} className="w-full shrink-0">
            <img src={src} alt="" className="aspect-video w-full object-cover" loading="lazy" />
          </div>
        ))}
      </div>

      {screenshots.length > 1 && (
        <>
          <button
            onClick={() => setI((p) => Math.max(0, p - 1))}
            disabled={i === 0}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md bg-black/50 p-1.5 text-white/60 transition hover:text-white disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setI((p) => Math.min(screenshots.length - 1, p + 1))}
            disabled={i === screenshots.length - 1}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md bg-black/50 p-1.5 text-white/60 transition hover:text-white disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {screenshots.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setI(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === i ? 'w-4 bg-steam-blue' : 'w-1.5 bg-white/30'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
