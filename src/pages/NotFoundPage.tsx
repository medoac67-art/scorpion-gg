import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 py-24 text-center">
      <SearchX className="h-10 w-10 text-white/20" />
      <p className="text-4xl font-bold text-white">404</p>
      <p className="text-sm text-white/40">
        This page doesn't exist or the title you're looking for isn't in the catalog.
      </p>
      <Link
        to="/"
        className="rounded-lg bg-steam-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-steam-blue"
      >
        Back to Store
      </Link>
    </div>
  )
}
