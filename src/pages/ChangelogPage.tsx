import { Sparkles } from 'lucide-react'

const RELEASES = [
  {
    version: 'v5.0',
    date: 'December 2026',
    badge: 'Latest',
    items: [
      '22 languages & Arabic dialects (Moroccan, Algerian, Tunisian, Libyan, Syrian, Palestinian, Emirati, Saudi, Egyptian, MSA, US/UK English, FR, ES, PT, IT, RU, FA, HI, ZH, JA, KO).',
      'New UI Theme Styles: Default, Classic Steam Theme, and Apple Glass UI (frosted translucent cards).',
      'Icon Pack Switcher: Default, Lucide, Windows, macOS, Steam Deck, and Ubuntu.',
      'Onboarding Tour, Rotating Announcements bar, Changelog, About page, Back to Top button.',
      'Multi-tag Genre filters, Release Year & Storage Size filters, Quick Mac/Linux platform icon toggles.',
      'Quick Preview modal, Screenshot fullscreen Lightbox, Copy Specs button, Print/PDF export, Keyboard Shortcuts help (?), and Open Graph meta tags.',
    ],
  },
  {
    version: 'v4.0',
    date: 'December 2026',
    badge: 'Major',
    items: [
      'Runs on My PC filter, Price Range filter, On Sale Only filter, and Random Game Picker.',
      'Instant Search Command Palette (Ctrl + K).',
      'Purple Cyberpunk & Sunset Gold themes with matching Scorpion icons.',
      'Light / Dark mode toggle, UI Scale (sm/md/lg), and Background Glow/Grid effects.',
      'Currency Converter (USD / MAD / EUR) and Shareable Wishlist Link (/wishlist?ids=...).',
    ],
  },
  {
    version: 'v3.0',
    date: 'December 2026',
    badge: 'Update',
    items: [
      'Subtle Web Audio Sound FX (heart chimes, theme switch sparkle, toggle clicks).',
      'Smooth page transitions, heart pop animations, and Focus Mode.',
    ],
  },
  {
    version: 'v2.0',
    date: 'December 2026',
    badge: 'Major',
    items: [
      'Wishlist page (/wishlist), Hero Slider, Hot Deals strip, Similar Games, PC Specs compatibility checker.',
      'PWA installability (manifest.json + Service Worker) and Export/Import JSON backup.',
      'Expanded catalog, mobile navigation bar, and themed 404 page.',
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
          <h1 className="text-lg font-bold text-white">Changelog & News</h1>
          <p className="text-xs text-white/45">Everything new in Scorpion GG</p>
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
