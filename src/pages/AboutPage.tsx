import { Link } from 'react-router-dom'
import BrandIcon from '../components/BrandIcon'
import { useSettings } from '../store/useSettings'
import { Info, ShieldCheck, Sparkles } from 'lucide-react'

export default function AboutPage() {
  const site = useSettings((s) => s.site)

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-steam-dark p-8 text-center">
        <BrandIcon pack={site.iconPack} theme={site.theme} size="lg" />
        <h1 className="text-2xl font-extrabold text-white">{site.siteTitle || 'Scorpion GG'}</h1>
        <p className="max-w-md text-sm text-white/60">
          {site.tagline || 'Discover and browse the finest PC games'}
        </p>
        <span className="rounded-full bg-steam-accent/20 px-3 py-1 text-xs font-bold text-steam-blue">
          Version 5.0 · Keyless Web Catalog
        </span>
      </div>

      <section className="rounded-xl border border-white/10 bg-steam-dark p-5 space-y-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          <Info className="h-4 w-4 text-steam-blue" /> About This Project
        </h2>
        <p className="text-xs leading-relaxed text-white/70">
          Scorpion GG is a fast, modern, keyless PC game catalog built with React, TypeScript,
          Vite, Tailwind CSS, and Zustand. All preferences, wishlist items, and PC spec checks stay
          privately in your browser via localStorage — no account, payment card, or external API key
          required.
        </p>
      </section>

      <section className="rounded-xl border border-white/10 bg-steam-dark p-5 space-y-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          <ShieldCheck className="h-4 w-4 text-emerald-400" /> Safe & Legal Notice
        </h2>
        <p className="text-xs leading-relaxed text-white/70">
          Scorpion GG does not host, crack, or resell copyrighted game files. Every game page links
          directly to its official Steam storefront. Optional JSON resource providers in Settings
          are user-configured and remain the user&apos;s sole responsibility.
        </p>
      </section>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="rounded-lg bg-steam-accent px-4 py-2 text-xs font-bold text-white transition hover:bg-steam-blue"
        >
          Browse Games
        </Link>
        <Link
          to="/changelog"
          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-steam-dark px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-steam-blue/50"
        >
          <Sparkles className="h-3.5 w-3.5 text-steam-blue" /> View Changelog
        </Link>
        <Link
          to="/settings"
          className="rounded-lg border border-white/10 bg-steam-dark px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-steam-blue/50"
        >
          Customize Theme
        </Link>
      </div>
    </div>
  )
}
