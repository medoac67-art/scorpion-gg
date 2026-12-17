import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cpu, Palette, Search, Sparkles, X } from 'lucide-react'

const STORAGE_KEY = 'scorpion-gg-tour-seen-v5'

export default function OnboardingTour({
  forceOpen,
  onCloseForce,
}: {
  forceOpen?: boolean
  onCloseForce?: () => void
}) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (forceOpen) {
      setStep(0)
      setOpen(true)
      return
    }
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setOpen(true)
      }
    } catch {
      // ignore
    }
  }, [forceOpen])

  if (!open) return null

  const close = () => {
    setOpen(false)
    try {
      localStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // ignore
    }
    onCloseForce?.()
  }

  const steps = [
    {
      icon: <Sparkles className="h-7 w-7 text-steam-blue" />,
      title: 'Welcome to Scorpion GG v5',
      desc: 'Browse popular PC games, check prices in USD/MAD/EUR, switch languages (22 languages & Arabic dialects), and customize your storefront.',
    },
    {
      icon: <Palette className="h-7 w-7 text-purple-400" />,
      title: 'Themes, Apple Glass & Icon Packs',
      desc: 'Open Settings to switch between Default, Steam Theme, and Apple Glass UI — plus choose Default, Lucide, Windows, macOS, Steam Deck, or Ubuntu icon packs.',
    },
    {
      icon: <Search className="h-7 w-7 text-emerald-400" />,
      title: 'Instant Search (Ctrl + K)',
      desc: 'Press Ctrl + K anytime to jump to any game, toggle Dark/Light mode, or pick a random game. Use multi-tag genres, year, and storage filters on the home page.',
    },
    {
      icon: <Cpu className="h-7 w-7 text-amber-400" />,
      title: 'PC Compatibility Check',
      desc: 'Set your RAM and GPU tier inside Settings → PC Specs to filter games that run on your PC and see estimates on every game page.',
    },
  ]

  const current = steps[step]

  return (
    <div
      className="no-print fixed inset-0 z-[110] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className="page-enter w-full max-w-md rounded-2xl border border-white/15 bg-steam-dark p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="rounded-full bg-steam-accent/20 px-2.5 py-0.5 text-[11px] font-bold text-steam-blue">
            Step {step + 1} / {steps.length}
          </span>
          <button
            type="button"
            onClick={close}
            aria-label="Close tour"
            className="rounded-md p-1 text-white/40 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-steam-card">
          {current.icon}
        </div>
        <h2 className="text-lg font-bold text-white">{current.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/65">{current.desc}</p>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={close}
            className="text-xs font-medium text-white/40 transition hover:text-white"
          >
            Skip
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 transition hover:bg-white/10"
              >
                Back
              </button>
            )}
            {step < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="rounded-lg bg-steam-accent px-4 py-1.5 text-xs font-bold text-white transition hover:bg-steam-blue"
              >
                Next →
              </button>
            ) : (
              <Link
                to="/settings"
                onClick={close}
                className="rounded-lg bg-steam-accent px-4 py-1.5 text-xs font-bold text-white transition hover:bg-steam-blue"
              >
                Customize Now
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
