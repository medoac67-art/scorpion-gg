import type { SteamGame } from '../types/steam'
import { useSettings, type ResourceProvider } from '../store/useSettings'

export interface ResourceDownload {
  title: string
  uris: string[]
  uploadDate?: string
  fileSize?: string
  provider: string
  steamAppId?: number
}

export interface ResourceFetchResult {
  items: ResourceDownload[]
  errors: string[]
  loadedProviders: number
  totalEntries: number
}

type RawEntry = {
  title?: string
  name?: string
  uris?: unknown[]
  uri?: string
  url?: string
  link?: string
  links?: unknown[]
  download_url?: string
  magnet?: string
  uploadDate?: string
  fileSize?: string
  steam_appid?: number | string
  appid?: number | string
}

function parsePayload(data: unknown): RawEntry[] {
  if (Array.isArray(data)) return data as RawEntry[]
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    const dl = obj.downloads ?? obj.games ?? obj.items ?? obj.data
    if (Array.isArray(dl)) return dl as RawEntry[]
    if (obj.title || obj.name || obj.uris || obj.url) return [obj as RawEntry]
  }
  return []
}

function extractUris(e: RawEntry): string[] {
  const out: string[] = []
  const push = (v: unknown) => {
    if (typeof v === 'string' && v.trim()) out.push(v.trim())
  }
  if (Array.isArray(e.uris)) e.uris.forEach(push)
  if (Array.isArray(e.links)) e.links.forEach(push)
  push(e.uri)
  push(e.url)
  push(e.link)
  push(e.download_url)
  push(e.magnet)
  return Array.from(new Set(out))
}

async function fetchProvider(provider: ResourceProvider): Promise<ResourceDownload[]> {
  const res = await fetch(provider.url)
  if (!res.ok) throw new Error(`${provider.label}: HTTP ${res.status}`)
  const data: unknown = await res.json()
  const entries = parsePayload(data)
  return entries
    .map((e) => {
      if (!e || typeof e !== 'object') return null
      const title = String(e.title ?? e.name ?? '').trim()
      const uris = extractUris(e)
      if (!title || uris.length === 0) return null
      const rawId = e.steam_appid ?? e.appid
      const parsedId = rawId !== undefined ? Number(rawId) : NaN
      return {
        title,
        uris,
        uploadDate: e.uploadDate ? String(e.uploadDate) : undefined,
        fileSize: e.fileSize ? String(e.fileSize) : undefined,
        provider: provider.label,
        steamAppId: Number.isFinite(parsedId) && parsedId > 0 ? parsedId : undefined,
      } satisfies ResourceDownload
    })
    .filter((x): x is ResourceDownload => x !== null)
}

const cache = new Map<string, { at: number; value: ResourceDownload[] }>()
const errorCache = new Map<string, string>()

export async function fetchAllResources(forceRefresh = false): Promise<ResourceFetchResult> {
  const { resources } = useSettings.getState()
  const enabled = resources.providers.filter((p) => p.enabled)
  if (enabled.length === 0) {
    return { items: [], errors: [], loadedProviders: 0, totalEntries: 0 }
  }
  const now = Date.now()
  const toFetch = enabled.filter((p) => {
    if (forceRefresh) return true
    const c = cache.get(p.id)
    return !c || now - c.at > 60_000
  })

  if (toFetch.length > 0) {
    const results = await Promise.allSettled(toFetch.map(fetchProvider))
    results.forEach((r, i) => {
      const p = toFetch[i]
      if (r.status === 'fulfilled') {
        cache.set(p.id, { at: now, value: r.value })
        errorCache.delete(p.id)
      } else {
        const msg = r.reason instanceof Error ? r.reason.message : 'Failed to fetch (CORS or network error)'
        errorCache.set(p.id, `${p.label}: ${msg}`)
      }
    })
  }

  const items = enabled.flatMap((p) => cache.get(p.id)?.value ?? [])
  const errors = enabled.map((p) => errorCache.get(p.id)).filter((x): x is string => Boolean(x))
  const loadedProviders = enabled.filter((p) => cache.has(p.id)).length
  return { items, errors, loadedProviders, totalEntries: items.length }
}

const ROMAN_MAP: Record<string, string> = {
  i: '1',
  ii: '2',
  iii: '3',
  iv: '4',
  v: '5',
  vi: '6',
  vii: '7',
  viii: '8',
  ix: '9',
  x: '10',
}

const IGNORED_WORDS = new Set([
  'the',
  'of',
  'and',
  'edition',
  'legacy',
  'enhanced',
  'remastered',
  'definitive',
  'goty',
  'deluxe',
  'ultimate',
  'complete',
  'directors',
  'cut',
  'build',
  'version',
  'ver',
  'update',
  'hotfix',
  'dlc',
  'patch',
  'free',
  'download',
  'online',
  'multi',
])

function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\bv\d+(\.\d+)*\b/gi, ' ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => ROMAN_MAP[w] ?? w)
    .filter((w) => !IGNORED_WORDS.has(w))
}

export function matchDownloads(
  game: SteamGame,
  all: ResourceDownload[],
): ResourceDownload[] {
  const name = game.name.toLowerCase().trim()
  const gTokens = tokens(name)
  const gNormalized = gTokens.join(' ')
  if (gTokens.length === 0) return []

  return all.filter((d) => {
    if (d.steamAppId && d.steamAppId === game.steam_appid) return true
    const title = d.title.toLowerCase()
    if (title.includes(name)) return true
    const tTokens = tokens(d.title)
    if (tTokens.length === 0) return false
    const tNormalized = tTokens.join(' ')
    if (gNormalized && tNormalized.includes(gNormalized)) return true
    const tSet = new Set(tTokens)
    return gTokens.every((g) => tSet.has(g))
  })
}
