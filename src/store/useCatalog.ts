import { create } from 'zustand'
import type { SteamGame } from '../types/steam'
import {
  STEAM_FEATURED_GAMES,
  fetchFullSteamAppList,
  fetchSteamSpyPage,
} from '../lib/steamApi'
import { CUSTOM_GAMES } from '../lib/customGames'
import { idbGet, idbSet } from '../lib/idb'
import { useSettings } from './useSettings'

const CATALOG_CACHE_KEY = 'full_steam_catalog_v6'
const MAX_STEAMSPY_PAGES = 120 // SteamSpy holds ~1000 games/page -> up to ~120k games!

export type CatalogSourceMode = 'seed' | 'cached' | 'steamspy' | 'steam_api'

interface CatalogState {
  games: SteamGame[]
  hydrating: boolean
  progressText: string
  loadedPages: number
  sourceMode: CatalogSourceMode
  lastSyncedAt?: number
  error?: string
  initCatalog: () => Promise<void>
  syncFullCatalog: (force?: boolean) => Promise<void>
  stopSync: () => void
  mergeGames: (incoming: SteamGame[]) => void
}

let abortFlag = false
let initialized = false

function dedupeMerge(base: SteamGame[], incoming: SteamGame[]): SteamGame[] {
  const map = new Map<number, SteamGame>()
  for (const g of base) {
    map.set(g.steam_appid, g)
  }
  for (const g of incoming) {
    const existing = map.get(g.steam_appid)
    if (existing?.is_custom && !g.is_custom) continue
    if (!existing) {
      map.set(g.steam_appid, g)
    } else if (existing.is_lite && !g.is_lite) {
      map.set(g.steam_appid, g)
    } else if (existing.is_lite && g.is_lite) {
      map.set(g.steam_appid, {
        ...existing,
        ...g,
        recommendations: g.recommendations ?? existing.recommendations,
        metacritic: g.metacritic ?? existing.metacritic,
        price_overview: g.price_overview ?? existing.price_overview,
        developers: g.developers.length ? g.developers : existing.developers,
        publishers: g.publishers.length ? g.publishers : existing.publishers,
      })
    }
  }
  return Array.from(map.values())
}

export const useCatalog = create<CatalogState>()((set, get) => ({
  games: [...CUSTOM_GAMES, ...STEAM_FEATURED_GAMES],
  hydrating: false,
  progressText: '',
  loadedPages: 0,
  sourceMode: 'seed',

  initCatalog: async () => {
    if (initialized) return
    initialized = true

    const cached = await idbGet<{
      at: number
      games: SteamGame[]
      mode: CatalogSourceMode
    }>(CATALOG_CACHE_KEY)

    if (cached && Array.isArray(cached.games) && cached.games.length > STEAM_FEATURED_GAMES.length) {
      set({
        games: dedupeMerge([...CUSTOM_GAMES, ...STEAM_FEATURED_GAMES], cached.games),
        sourceMode: 'cached',
        lastSyncedAt: cached.at,
      })
      return
    }

    if (useSettings.getState().catalog.autoLoadFullCatalog) {
      void get().syncFullCatalog(false)
    }
  },

  stopSync: () => {
    abortFlag = true
    set({ hydrating: false, progressText: 'Sync paused' })
  },

  mergeGames: (incoming) => {
    if (!incoming.length) return
    set((s) => ({
      games: dedupeMerge(s.games, incoming),
    }))
  },

  syncFullCatalog: async (force = false) => {
    if (get().hydrating && !force) return
    abortFlag = false

    const apiKey = useSettings.getState().catalog.steamApiKey.trim()
    set({
      hydrating: true,
      error: undefined,
      loadedPages: 0,
      progressText: 'Connecting to Steam catalog…',
    })

    try {
      // Strategy 1: Load SteamSpy pages (rich data: ratings, owners, prices, devs — 1000 games/page)
      let current = dedupeMerge([...CUSTOM_GAMES, ...STEAM_FEATURED_GAMES], get().games)
      let gotAnyRich = false

      for (let page = 0; page < MAX_STEAMSPY_PAGES; page += 1) {
        if (abortFlag) break
        set({
          progressText: `Loading Steam catalog page ${page + 1} (${current.length.toLocaleString()} games)…`,
          loadedPages: page,
        })
        try {
          const batch = await fetchSteamSpyPage(page)
          if (batch.length === 0) break
          gotAnyRich = true
          current = dedupeMerge(current, batch)
          set({
            games: current,
            sourceMode: 'steamspy',
            loadedPages: page + 1,
            progressText: `Loaded ${current.length.toLocaleString()} games across ${page + 1} API pages…`,
          })
          // Save checkpoint every 5 pages so refresh keeps progress!
          if ((page + 1) % 5 === 0) {
            void idbSet(CATALOG_CACHE_KEY, {
              at: Date.now(),
              games: current,
              mode: 'steamspy' as const,
            })
          }
          // Gentle pacing to avoid rate limiting
          if (batch.length < 500) break
        } catch {
          if (page === 0) break
          // On later pages stop gracefully and keep everything loaded so far
          break
        }
      }

      if (!abortFlag) {
        // Strategy 2: Also fetch full Steam app list (all remaining Steam appids — 100k+ apps)
        set({
          progressText: `Fetching full Steam AppList (${current.length.toLocaleString()} loaded so far)…`,
        })
        try {
          const fullList = await fetchFullSteamAppList(apiKey, (loaded) => {
            set({
              progressText: `Merging full Steam AppList: ${loaded.toLocaleString()} apps…`,
            })
          })
          if (fullList.length > 0 && !abortFlag) {
            current = dedupeMerge(current, fullList)
            set({
              games: current,
              sourceMode: 'steam_api',
              lastSyncedAt: Date.now(),
              progressText: `Full Steam catalog ready: ${current.length.toLocaleString()} games`,
            })
            await idbSet(CATALOG_CACHE_KEY, {
              at: Date.now(),
              games: current,
              mode: 'steam_api' as const,
            })
            set({ hydrating: false })
            return
          }
        } catch (err) {
          if (!gotAnyRich) {
            throw err
          }
        }
      }

      if (gotAnyRich) {
        await idbSet(CATALOG_CACHE_KEY, {
          at: Date.now(),
          games: current,
          mode: 'steamspy' as const,
        })
        set({
          hydrating: false,
          lastSyncedAt: Date.now(),
          progressText: `Loaded ${current.length.toLocaleString()} Steam games`,
        })
      } else {
        set({
          hydrating: false,
          error: 'Could not reach live Steam API right now. Showing verified local catalog.',
          progressText: '',
        })
      }
    } catch (err) {
      set({
        hydrating: false,
        error: err instanceof Error ? err.message : 'Failed to sync Steam catalog',
        progressText: '',
      })
    }
  },
}))
