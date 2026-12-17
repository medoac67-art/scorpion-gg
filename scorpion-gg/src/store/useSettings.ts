import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CurrencyCode } from '../lib/currency'
import type { Lang } from '../lib/i18n'

export type UiThemeStyle = 'default' | 'steam' | 'apple-glass'
export type IconPack = 'default' | 'lucide' | 'windows' | 'mac' | 'steamdeck' | 'ubuntu'

export interface ResourceProvider {
  id: string
  label: string
  url: string
  enabled: boolean
}

export interface SettingsState {
  site: {
    siteTitle: string
    tagline: string
    author: string
    description: string
    theme: 'default' | 'ocean' | 'crimson' | 'forest' | 'cyberpunk' | 'gold'
    uiThemeStyle: UiThemeStyle
    iconPack: IconPack
    colorMode: 'dark' | 'light'
    language: Lang
    currency: CurrencyCode
  }
  catalog: {
    sortBy: 'popular' | 'rating' | 'release' | 'name'
    defaultPlatform: 'windows' | 'mac' | 'linux' | 'free' | 'all'
    showFreeGames: boolean
    showComingSoon: boolean
    minMetacritic: number
    itemsPerPage: number
  }
  display: {
    cardView: 'grid' | 'list' | 'compact'
    uiScale: 'sm' | 'md' | 'lg'
    bgEffect: 'none' | 'glow' | 'grid'
    showScreenshots: boolean
    showRequirements: boolean
    showMetacritic: boolean
    showRecommendations: boolean
    imageQuality: 'auto' | 'low' | 'high'
    soundFx: boolean
    animations: boolean
    focusMode: boolean
  }
  resources: {
    providers: ResourceProvider[]
  }
}

export const DEFAULT_SETTINGS: SettingsState = {
  site: {
    siteTitle: 'Scorpion GG',
    tagline: 'Discover and browse the finest PC games',
    author: 'Scorpion GG',
    description:
      'A keyless local catalog of popular PC games with prices, ratings, screenshots and system requirements.',
    theme: 'default',
    uiThemeStyle: 'default',
    iconPack: 'default',
    colorMode: 'dark',
    language: 'en-US',
    currency: 'USD',
  },
  catalog: {
    sortBy: 'popular',
    defaultPlatform: 'all',
    showFreeGames: true,
    showComingSoon: true,
    minMetacritic: 0,
    itemsPerPage: 96,
  },
  display: {
    cardView: 'grid',
    uiScale: 'md',
    bgEffect: 'glow',
    showScreenshots: true,
    showRequirements: true,
    showMetacritic: true,
    showRecommendations: true,
    imageQuality: 'auto',
    soundFx: true,
    animations: true,
    focusMode: false,
  },
  resources: {
    providers: [],
  },
}

interface SettingsStore extends SettingsState {
  setSite: (patch: Partial<SettingsState['site']>) => void
  setCatalog: (patch: Partial<SettingsState['catalog']>) => void
  setDisplay: (patch: Partial<SettingsState['display']>) => void
  setResources: (patch: Partial<SettingsState['resources']>) => void
  importAll: (data: Partial<SettingsState>) => void
  addProvider: (p: Omit<ResourceProvider, 'id'>) => void
  updateProvider: (id: string, patch: Partial<ResourceProvider>) => void
  removeProvider: (id: string) => void
  reset: () => void
}

const newId = () => Math.random().toString(36).slice(2, 10)

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setSite: (patch) => set((s) => ({ ...s, site: { ...s.site, ...patch } })),
      setCatalog: (patch) => set((s) => ({ ...s, catalog: { ...s.catalog, ...patch } })),
      setDisplay: (patch) => set((s) => ({ ...s, display: { ...s.display, ...patch } })),
      setResources: (patch) =>
        set((s) => ({ ...s, resources: { ...s.resources, ...patch } })),
      importAll: (data) =>
        set((s) => ({
          ...s,
          site: { ...DEFAULT_SETTINGS.site, ...s.site, ...(data.site ?? {}) },
          catalog: { ...DEFAULT_SETTINGS.catalog, ...s.catalog, ...(data.catalog ?? {}) },
          display: { ...DEFAULT_SETTINGS.display, ...s.display, ...(data.display ?? {}) },
          resources: {
            providers: Array.isArray(data.resources?.providers)
              ? data.resources.providers
              : s.resources.providers,
          },
        })),
      addProvider: (p) =>
        set((s) => ({
          ...s,
          resources: {
            providers: [...s.resources.providers, { ...p, id: newId() }],
          },
        })),
      updateProvider: (id, patch) =>
        set((s) => ({
          ...s,
          resources: {
            providers: s.resources.providers.map((p) =>
              p.id === id ? { ...p, ...patch } : p,
            ),
          },
        })),
      removeProvider: (id) =>
        set((s) => ({
          ...s,
          resources: {
            providers: s.resources.providers.filter((p) => p.id !== id),
          },
        })),
      reset: () => set({ ...DEFAULT_SETTINGS }),
    }),
    {
      name: 'scorpion-gg-settings',
    },
  ),
)
