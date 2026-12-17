import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PcSpecs } from '../lib/specCheck'

interface LibraryState {
  wishlist: number[]
  pcSpecs: PcSpecs
  toggleWishlist: (appid: number) => void
  hasWishlist: (appid: number) => boolean
  clearWishlist: () => void
  setWishlist: (ids: number[]) => void
  setPcSpecs: (patch: Partial<PcSpecs>) => void
}

export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      pcSpecs: {
        ramGb: 8,
        gpuTier: 'mid',
      },
      toggleWishlist: (appid) =>
        set((s) => ({
          wishlist: s.wishlist.includes(appid)
            ? s.wishlist.filter((id) => id !== appid)
            : [...s.wishlist, appid],
        })),
      hasWishlist: (appid) => get().wishlist.includes(appid),
      clearWishlist: () => set({ wishlist: [] }),
      setWishlist: (ids) => set({ wishlist: Array.from(new Set(ids.filter((n) => Number.isFinite(n)))) }),
      setPcSpecs: (patch) => set((s) => ({ pcSpecs: { ...s.pcSpecs, ...patch } })),
    }),
    {
      name: 'scorpion-gg-library',
    },
  ),
)
