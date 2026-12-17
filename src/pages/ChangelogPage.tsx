import { Sparkles } from 'lucide-react'

const RELEASES = [
  {
    version: 'v5.2',
    date: 'December 2026',
    badge: 'Latest',
    items: [
      'Smart search now supports abbreviations and full series names (for example, searching GTA or Grand Theft Auto shows all entries).',
      'Added Grand Theft Auto V Enhanced, GTA IV: The Complete Edition, San Andreas, Vice City, and GTA III.',
      'Fixed search window scrolling so the page behind it stays locked and results fit cleanly inside the frame.',
      'Simplified the About and Updates pages and removed external store links.',
    ],
  },
  {
    version: 'v5.1',
    date: 'December 2026',
    badge: 'Update',
    items: [
      'Fixed mismatched game titles and cover images.',
      'Added automatic fallback covers when an image fails to load.',
      'Improved resource feed matching and added a Refresh button.',
      'Increased max games per page up to 288 with First, Last, and Jump-to-page controls.',
    ],
  },
  {
    version: 'v5.0',
    date: 'December 2026',
    badge: 'Major',
    items: [
      '22 languages and Arabic dialects.',
      'New visual styles: Default, Classic Steam, and Apple Glass.',
      'Icon pack switcher, Welcome Tour, Changelog, About page, and Back to Top button.',
      'Multi-tag Genre, Release Year, Storage Size, and Mac/Linux quick filters.',
      'Quick Preview, fullscreen Screenshot viewer, Copy Specs, Print view, and Keyboard Shortcuts.',
    ],
  },
  {
    version: 'v4.0',
    date: 'December 2026',
    badge: 'Major',
    items: [
      'Runs on My PC filter, Price Range, On Sale Only, and Random Game Picker.',
      'Quick Search window (Ctrl + K).',
      'Cyberpunk Purple and Sunset Gold themes.',
      'Light and Dark modes, UI scale, background effects, currency switcher, and shareable wishlist links.',
    ],
  },
]

export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-steam-accent/15 text-steam-blue">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Updates</h1>
          <p className="text-xs text-white/45">What is new in Scorpion GG</p>
        </div>
      </div>

      <div className="space-y-4">
        {RELEASES.map((rel) => (
          <section
            key={rel.version}
            className="rounded-xl border border-white/10 bg-steam-dark p-5"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-white">{rel.version}</h2>
              <span className="rounded-full bg-steam-accent/20 px-2 py-0.5 text-[10px] font-bold uppercase text-steam-blue">
                {rel.badge}
              </span>
              <span className="text-xs text-white/40">{rel.date}</span>
            </div>
            <ul className="list-disc space-y-1.5 ps-5 text-xs leading-relaxed text-white/70">
              {rel.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
