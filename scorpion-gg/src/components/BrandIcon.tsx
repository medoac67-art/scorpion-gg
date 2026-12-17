import { Gamepad2, Monitor, Laptop, Terminal } from 'lucide-react'
import { getThemeIcon } from '../lib/themeIcons'
import type { IconPack, SettingsState } from '../store/useSettings'

export default function BrandIcon({
  pack = 'default',
  theme = 'default',
  size = 'md',
}: {
  pack?: IconPack
  theme?: SettingsState['site']['theme']
  size?: 'sm' | 'md' | 'lg'
}) {
  const box = size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-16 w-16' : 'h-9 w-9'
  const ico = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-8 w-8' : 'h-5 w-5'

  if (pack === 'lucide') {
    return (
      <div
        className={`flex ${box} shrink-0 items-center justify-center rounded-lg border border-steam-blue/30 bg-steam-accent/15 text-steam-blue`}
      >
        <Gamepad2 className={ico} />
      </div>
    )
  }

  if (pack === 'windows') {
    return (
      <div
        className={`grid ${box} shrink-0 grid-cols-2 gap-0.5 rounded-md bg-sky-500/15 p-1.5 ring-1 ring-sky-400/40`}
        title="Windows Icon Pack"
      >
        <span className="rounded-[1px] bg-sky-400" />
        <span className="rounded-[1px] bg-sky-400" />
        <span className="rounded-[1px] bg-sky-400" />
        <span className="rounded-[1px] bg-sky-400" />
      </div>
    )
  }

  if (pack === 'mac') {
    return (
      <div
        className={`flex ${box} shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900 shadow-inner ring-1 ring-white/40`}
        title="macOS Icon Pack"
      >
        <Laptop className={ico} />
      </div>
    )
  }

  if (pack === 'steamdeck') {
    return (
      <div
        className={`flex ${box} shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 via-indigo-600 to-slate-900 text-white shadow ring-1 ring-sky-400/40`}
        title="Steam Deck Icon Pack"
      >
        <Monitor className={ico} />
      </div>
    )
  }

  if (pack === 'ubuntu') {
    return (
      <div
        className={`flex ${box} shrink-0 items-center justify-center rounded-full bg-[#E95420] text-white shadow ring-1 ring-orange-300/40`}
        title="Ubuntu Linux Icon Pack"
      >
        <Terminal className={ico} />
      </div>
    )
  }

  return (
    <img
      src={getThemeIcon(theme)}
      alt="Scorpion GG"
      className={`${box} shrink-0 rounded-lg border border-white/10 object-cover shadow-md transition-all duration-300`}
    />
  )
}
