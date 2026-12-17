import { Link } from 'react-router-dom'
import { useSettings } from '../store/useSettings'
import BrandIcon from '../components/BrandIcon'
import { useT } from '../lib/i18n'

export default function NotFoundPage() {
  const theme = useSettings((s) => s.site.theme)
  const iconPack = useSettings((s) => s.site.iconPack)
  const lang = useSettings((s) => s.site.language)
  const t = useT(lang)

  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <BrandIcon pack={iconPack} theme={theme} size="lg" />
      <p className="text-6xl font-extrabold tracking-tight text-steam-blue">404</p>
      <h1 className="text-xl font-bold text-white">{t.notFoundTitle}</h1>
      <p className="text-sm text-white/50">{t.notFoundSub}</p>
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        <Link
          to="/"
          className="rounded-lg bg-steam-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-steam-blue"
        >
          {t.backToStore}
        </Link>
        <Link
          to="/wishlist"
          className="rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          {t.wishlist}
        </Link>
      </div>
    </div>
  )
}
