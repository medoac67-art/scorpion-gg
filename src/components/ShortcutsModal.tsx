import { Keyboard, X } from 'lucide-react'

const SHORTCUTS = [
  { keys: 'Ctrl + K', desc: 'Open instant search & command palette' },
  { keys: '/', desc: 'Focus the catalog search box' },
  { keys: '?', desc: 'Show this keyboard shortcuts help' },
  { keys: 'Esc', desc: 'Close open modal or lightbox' },
  { keys: '← / →', desc: 'Navigate screenshots inside Lightbox' },
]

export default function ShortcutsModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  if (!open) return null

  return (
    <div
      className="no-print fixed inset-0 z-[105] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="page-enter w-full max-w-sm rounded-2xl border border-white/15 bg-steam-dark p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Keyboard className="h-4 w-4 text-steam-blue" /> Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts"
            className="rounded-md p-1 text-white/40 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="flex items-center justify-between gap-3 text-xs">
              <span className="text-white/65">{s.desc}</span>
              <kbd className="shrink-0 rounded border border-white/15 bg-steam-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-steam-blue">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
