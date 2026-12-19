import type { SteamGame } from '../types/steam'
import { steamHeaderUrl } from './steamApi'
import { isTauri, tauriInvoke } from './runtime'

export type CatalogueCategory = 'hot' | 'weekly' | 'achievements'

interface RawAsset {
  objectId?: string
  shop?: string
  title?: string
  coverImageUrl?: string
  libraryHeroImageUrl?: string
  logoImageUrl?: string
  iconUrl?: string
  genres?: string[]
  developers?: string[]
  publishers?: string[]
}

export interface GameReview {
  id: string
  reviewHtml?: string
  score?: number
  upvotes?: number
  downvotes?: number
  createdAt?: string
  user?: {
    displayName?: string
    username?: string
    profileImageUrl?: string | null
  }
}

export interface ReviewsResponse {
  reviews: GameReview[]
  totalCount: number
}

function mapAssetToGame(item: RawAsset): SteamGame | null {
  const appid = Number(item.objectId)
  if (!Number.isFinite(appid) || appid <= 0 || !item.title) return null
  const cover = item.coverImageUrl || item.libraryHeroImageUrl || steamHeaderUrl(appid)
  return {
    id: appid,
    steam_appid: appid,
    name: item.title,
    header_image: cover,
    screenshots: [],
    short_description: '',
    developers: item.developers ?? [],
    publishers: item.publishers ?? [],
    release_date: { coming_soon: false, date: '' },
    genres: (item.genres ?? []).map((g, i) => ({ id: String(i + 1), description: g })),
    platforms: { windows: true, mac: false, linux: false },
    is_free: false,
    is_lite: true,
  }
}

export async function fetchHomeCategory(
  category: CatalogueCategory,
  take = 12,
  skip = 0,
): Promise<SteamGame[]> {
  let data: unknown
  if (isTauri()) {
    const raw = await tauriInvoke<string>('fetch_catalogue', { category, take, skip })
    data = JSON.parse(raw)
  } else {
    const res = await fetch(
      `/api/proxy?target=catalogue&category=${encodeURIComponent(category)}&take=${take}&skip=${skip}`,
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    data = await res.json()
  }
  if (!Array.isArray(data)) return []
  return (data as RawAsset[])
    .map(mapAssetToGame)
    .filter((g): g is SteamGame => g !== null)
}

export interface CatalogueSearchParams {
  title?: string
  genres?: string[]
  sortBy?: 'popularity' | 'rating' | 'releaseDate'
  sortOrder?: 'desc' | 'asc'
  take: number
  skip: number
}

export interface CatalogueSearchResult {
  items: SteamGame[]
  totalCount: number
}

export async function searchRemoteCatalogue(
  params: CatalogueSearchParams,
): Promise<CatalogueSearchResult> {
  const payload = JSON.stringify({
    title: params.title ?? '',
    sortBy: params.sortBy ?? 'popularity',
    sortOrder: params.sortOrder ?? 'desc',
    genres: params.genres ?? [],
    tags: [],
    developers: [],
    publishers: [],
    downloadSourceIds: [],
    downloadSourceFingerprints: [],
    protondbSupportBadges: [],
    deckCompatibility: [],
    take: params.take,
    skip: params.skip,
  })

  let data: { edges?: RawAsset[]; count?: number }
  if (isTauri()) {
    const raw = await tauriInvoke<string>('search_catalogue', { payloadJson: payload })
    data = JSON.parse(raw) as { edges?: RawAsset[]; count?: number }
  } else {
    const res = await fetch('/api/proxy?target=catalogue-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    data = (await res.json()) as { edges?: RawAsset[]; count?: number }
  }

  const items = (data.edges ?? [])
    .map(mapAssetToGame)
    .filter((g): g is SteamGame => g !== null)
  return {
    items,
    totalCount: typeof data.count === 'number' ? data.count : items.length,
  }
}

export async function fetchGameReviews(
  objectId: number | string,
  sortBy: 'newest' | 'score' | 'upvotes' = 'newest',
  take = 20,
  skip = 0,
): Promise<ReviewsResponse> {
  let data: { reviews?: GameReview[]; totalCount?: number }
  if (isTauri()) {
    const raw = await tauriInvoke<string>('fetch_reviews', {
      objectId: String(objectId),
      sortBy,
      take,
      skip,
    })
    data = JSON.parse(raw) as { reviews?: GameReview[]; totalCount?: number }
  } else {
    const res = await fetch(
      `/api/proxy?target=reviews&shop=steam&objectId=${encodeURIComponent(String(objectId))}&take=${take}&skip=${skip}&sortBy=${encodeURIComponent(sortBy)}`,
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    data = (await res.json()) as { reviews?: GameReview[]; totalCount?: number }
  }
  return {
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
    totalCount: typeof data.totalCount === 'number' ? data.totalCount : 0,
  }
}

export async function fetchCatalogueGenres(): Promise<string[]> {
  try {
    if (isTauri()) {
      const raw = await tauriInvoke<string>('fetch_remote_json', {
        url: 'https://hydra-api-us-east-1.losbroxas.org/catalogue/steam/genres?language=en',
      })
      const data = JSON.parse(raw) as unknown
      return Array.isArray(data) ? data.filter((x): x is string => typeof x === 'string') : []
    }
    const res = await fetch('/api/proxy?target=catalogue-genres')
    if (!res.ok) return []
    const data = (await res.json()) as unknown
    return Array.isArray(data) ? data.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}
