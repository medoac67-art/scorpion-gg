import type { SettingsState } from '../store/useSettings'

export type ThemeKey = SettingsState['site']['theme']

export const THEME_ICONS: Record<ThemeKey, string> = {
  default: '/icons/scorpion-cyan.png',
  ocean: '/icons/scorpion-cyan.png',
  crimson: '/icons/scorpion-crimson.png',
  forest: '/icons/scorpion-emerald.png',
  cyberpunk: '/icons/scorpion-purple.png',
  gold: '/icons/scorpion-gold.png',
}

export function getThemeIcon(theme: ThemeKey | undefined): string {
  return THEME_ICONS[theme ?? 'default'] ?? THEME_ICONS.default
}
