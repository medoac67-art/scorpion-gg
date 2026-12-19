export interface CustomDownloadEntry {
  provider: string
  title: string
  fileSize?: string
  sizeNote?: string
  uploadDate?: string
  uris: string[]
}

export interface SteamGame {
  id: number
  name: string
  header_image: string
  cover_image?: string
  screenshots: { id: number; path_thumbnail: string; path_full: string }[]
  movies?: { id: number; name: string; thumbnail: string; mp4: { 480: string; max: string } }[]
  short_description: string
  detailed_description?: string
  developers: string[]
  publishers: string[]
  release_date: { coming_soon: boolean; date: string }
  genres: { id: string; description: string }[]
  platforms: { windows: boolean; mac: boolean; linux: boolean }
  price_overview?: {
    currency: string
    initial: number
    final: number
    discount_percent: number
    display: string
  }
  is_free: boolean
  metacritic?: { score: number; url: string }
  recommendations?: { total: number }
  pc_requirements?: { minimum?: string; recommended?: string }
  steam_appid: number
  /** True when the entry came from the lightweight full Steam app list and needs on-demand detail hydration. */
  is_lite?: boolean
  /** Estimated storage size in GB when known. */
  storage_gb?: number
  /** True when this entry is a manually added local/custom listing (skip remote Steam hydration). */
  is_custom?: boolean
  original_size?: string
  repack_size?: string
  repack_label?: string
  custom_downloads?: CustomDownloadEntry[]
}

export interface SearchFilters {
  search?: string
  genre?: string
  platform?: 'windows' | 'mac' | 'linux' | 'free' | 'all'
  sort?: 'popular' | 'rating' | 'release' | 'name' | 'price_asc' | 'price_desc'
  price?: 'all' | 'free' | 'under10' | 'under30'
  onSaleOnly?: boolean
}
