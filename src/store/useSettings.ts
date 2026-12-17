import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeName = 'default' | 'ocean' | 'crimson' | 'forest' | 'cyberpunk' | 'sunset' | 'gold'
export type IconPack = 'default' | 'scorpion' | 'minimal' | 'cyber' | 'gold' | (string & {})
export type CurrencyCode = 'USD' | 'EUR' | 'MAD'
export type UiScale = 'sm' | 'md' | 'lg'
export type LanguageCode = 'en' | 'ar' | 'fr'

export interface ResourceProvider {
  id: string
  label: string
  url: string
  enabled: boolean
  /** True when uploaded from a local .json file and stored in IndexedDB. */
  isLocal?: boolean
  entryCount?: number
}

export interface SettingsState {
  site: {
    siteTitle: string
    tagline: string
    description: string
    theme: ThemeName
    iconPack: IconPack
    language: LanguageCode
    lightMode: boolean
    uiScale: UiScale
    bgGlow: boolean
    currency: CurrencyCode
    soundFx: boolean
  }
  catalog: {
    sortBy: 'popular' | 'rating' | 'release' | 'name'
    defaultPlatform: 'windows' | 'mac' | 'linux' | 'free' | 'all'
    showFreeGames: boolean
    showComingSoon: boolean
    minMetacritic: number
    itemsPerPage: number
    autoLoadFullCatalog: boolean
    steamApiKey: string
  }
  display: {
    cardView: 'grid' | 'list' | 'compact'
    showScreenshots: boolean
    showRequirements: boolean
    showMetacritic: boolean
    showRecommendations: boolean
    imageQuality: 'auto' | 'low' | 'high'
    soundFx: boolean
  }
  resources: {
    providers: ResourceProvider[]
  }
  wishlist: number[]
}

export const ITEMS_PER_PAGE_OPTIONS = [24, 48, 96, 144, 192, 240, 288] as const

export const DEFAULT_SETTINGS: SettingsState = {
  site: {
    siteTitle: 'Scorpion GG',
    tagline: 'Full Steam catalog · fast search · multi-source downloads',
    description:
      'Browse the complete Steam catalog with real-time pagination, smart filtering, specs, and customizable download resources.',
    theme: 'default',
    iconPack: 'default',
    language: 'en',
    lightMode: false,
    uiScale: 'md',
    bgGlow: true,
    currency: 'USD',
    soundFx: false,
  },
  catalog: {
    sortBy: 'popular',
    defaultPlatform: 'all',
    showFreeGames: true,
    showComingSoon: true,
    minMetacritic: 0,
    itemsPerPage: 96,
    autoLoadFullCatalog: true,
    steamApiKey: '',
  },
  display: {
    cardView: 'grid',
    showScreenshots: true,
    showRequirements: true,
    showMetacritic: true,
    showRecommendations: true,
    imageQuality: 'auto',
    soundFx: false,
  },
  resources: {
    providers: [],
  },
  wishlist: [],
}

interface SettingsStore extends SettingsState {
  setSite: (patch: Partial<SettingsState['site']>) => void
  setCatalog: (patch: Partial<SettingsState['catalog']>) => void
  setDisplay: (patch: Partial<SettingsState['display']>) => void
  setResources: (patch: Partial<SettingsState['resources']>) => void
  addProvider: (p: Omit<ResourceProvider, 'id'>) => string
  updateProvider: (id: string, patch: Partial<ResourceProvider>) => void
  removeProvider: (id: string) => void
  toggleWishlist: (appid: number) => void
  reset: () => void
}

const newId = () => Math.random().toString(36).slice(2, 10)

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setSite: (patch) => set((s) => ({ ...s, site: { ...s.site, ...patch } })),
      setCatalog: (patch) =>
        set((s) => ({
          ...s,
          catalog: {
            ...s.catalog,
            ...patch,
            itemsPerPage:
              patch.itemsPerPage !== undefined
                ? Math.min(288, Math.max(12, Number(patch.itemsPerPage) || 96))
                : s.catalog.itemsPerPage,
          },
        })),
      setDisplay: (patch) => set((s) => ({ ...s, display: { ...s.display, ...patch } })),
      setResources: (patch) =>
        set((s) => ({ ...s, resources: { ...s.resources, ...patch } })),
      addProvider: (p) => {
        const id = newId()
        set((s) => ({
          ...s,
          resources: {
            providers: [...s.resources.providers, { ...p, id }],
          },
        }))
        return id
      },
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
      toggleWishlist: (appid) =>
        set((s) => ({
          ...s,
          wishlist: s.wishlist.includes(appid)
            ? s.wishlist.filter((id) => id !== appid)
            : [...s.wishlist, appid],
        })),
      reset: () => set({ ...DEFAULT_SETTINGS }),
    }),
    {
      name: 'scorpion-gg-settings-v6',
      merge: (persisted, current) => {
        const p = (persisted as Partial<SettingsState>) || {}
        return {
          ...current,
          site: { ...current.site, ...(p.site || {}) },
          catalog: { ...current.catalog, ...(p.catalog || {}) },
          display: { ...current.display, ...(p.display || {}) },
          resources: {
            providers: p.resources?.providers ?? current.resources.providers,
          },
          wishlist: Array.isArray(p.wishlist) ? p.wishlist : current.wishlist,
        }
      },
    },
  ),
)

export function formatPrice(usdCents: number, currency: CurrencyCode): string {
  const usd = usdCents / 100
  if (currency === 'EUR') return `€${(usd * 0.92).toFixed(2)}`
  if (currency === 'MAD') return `${Math.round(usd * 9.9)} MAD`
  return `$${usd.toFixed(2)}`
}
