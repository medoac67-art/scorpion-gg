export interface SteamGame {
  id: number
  name: string
  header_image: string
  screenshots: { id: number; path_thumbnail: string; path_full: string }[]
  movies?: { id: number; name: string; thumbnail: string; mp4: { 480: string; max: string } }[]
  short_description: string
  detailed_description?: string
  developers: string[]
  publishers: string[]
  release_date: { coming_soon: boolean; date: string }
  genres: { id: string; description: string }[]
  platforms: { windows: boolean; mac: boolean; linux: boolean }
  price_overview?: { currency: string; initial: number; final: number; discount_percent: number; display: string }
  is_free: boolean
  metacritic?: { score: number; url: string }
  recommendations?: { total: number }
  pc_requirements?: { minimum?: string; recommended?: string }
  steam_appid: number
}

export type PriceRange = 'all' | 'free' | 'under10' | 'under30'
export type ReleaseYearFilter = 'all' | '2022+' | '2018-2021' | 'classic'
export type StorageFilter = 'all' | '10' | '30' | '60'

export interface SearchFilters {
  search?: string
  genre?: string
  genres?: string[]
  platform?: 'windows' | 'mac' | 'linux' | 'free' | 'all'
  sort?: 'popular' | 'rating' | 'release' | 'name'
  priceRange?: PriceRange
  releaseYear?: ReleaseYearFilter
  maxStorage?: StorageFilter
  onSaleOnly?: boolean
  runsOnMyPc?: boolean
}
