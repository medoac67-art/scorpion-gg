import type { SteamGame } from '../types/steam'
import { useSettings, type ResourceProvider } from '../store/useSettings'
import { idbClearByPrefix, idbDel, idbGet, idbSet } from './idb'
import { isTauri, tauriInvoke } from './runtime'

export interface ResourceUriGroup {
  host: string
  links: string[]
}

export interface ResourceDownload {
  title: string
  uris: string[]
  uriGroups?: ResourceUriGroup[]
  uploadDate?: string
  fileSize?: string
  sizeNote?: string
  provider: string
  providerId: string
  steamAppId?: number
}

export interface ProviderStatus {
  providerId: string
  label: string
  url: string
  status: 'idle' | 'loading' | 'ok' | 'error'
  count: number
  via?: 'local' | 'proxy' | 'direct' | 'corsproxy' | 'allorigins' | 'cache'
  updatedAt?: number
  error?: string
}

type RawEntry = {
  title?: unknown
  name?: unknown
  uris?: unknown
  uriGroups?: unknown
  uploadDate?: unknown
  fileSize?: unknown
  steamAppId?: unknown
  appid?: unknown
}

const CACHE_PREFIX = 'resource_feed_v6:'
const CACHE_TTL_MS = 6 * 60 * 60 * 1000 // 6 hours

const memoryCache = new Map<string, { at: number; value: ResourceDownload[]; via: ProviderStatus['via'] }>()
const statusMap = new Map<string, ProviderStatus>()

export function getProviderStatus(providerId: string): ProviderStatus | undefined {
  return statusMap.get(providerId)
}

export function getAllProviderStatuses(): ProviderStatus[] {
  return Array.from(statusMap.values())
}

function cleanFileSize(raw: unknown): { fileSize?: string; sizeNote?: string } {
  if (raw === undefined || raw === null) return {}
  const str = String(raw).trim()
  if (!str) return {}
  const parts = str
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const main = (parts[0] || '').replace(/\bMGB\b/gi, 'MB').replace(/\s+/g, ' ').trim()
  const note = parts.slice(1).join(' · ').trim()
  return {
    fileSize: main || undefined,
    sizeNote: note || undefined,
  }
}

function hostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'Mirror'
  }
}

function parseUriGroups(rawGroups: unknown): ResourceUriGroup[] {
  if (!Array.isArray(rawGroups)) return []
  const out: ResourceUriGroup[] = []
  for (const group of rawGroups) {
    if (!Array.isArray(group)) continue
    const links = group
      .filter((u): u is string => typeof u === 'string' && /^https?:\/\//i.test(u.trim()))
      .map((u) => u.trim())
    if (links.length === 0) continue
    out.push({
      host: hostLabel(links[0]),
      links,
    })
  }
  return out
}

function extractEntries(data: unknown): RawEntry[] {
  if (Array.isArray(data)) return data as RawEntry[]
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    const list = obj.downloads ?? obj.games ?? obj.items ?? obj.data
    if (Array.isArray(list)) return list as RawEntry[]
    if (obj.title || obj.name || obj.uris || obj.uriGroups) return [obj as RawEntry]
  }
  return []
}

function normalizeEntries(data: unknown, provider: { id: string; label: string }): ResourceDownload[] {
  const raw = extractEntries(data)
  const out: ResourceDownload[] = []

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue
    const titleRaw = entry.title ?? entry.name
    const title = typeof titleRaw === 'string' ? titleRaw.trim() : ''
    if (!title) continue

    const uris: string[] = Array.isArray(entry.uris)
      ? entry.uris
          .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
          .map((u) => u.trim())
      : []

    const uriGroups = parseUriGroups(entry.uriGroups)

    if (uris.length === 0 && uriGroups.length === 0) continue

    const { fileSize, sizeNote } = cleanFileSize(entry.fileSize)
    const uploadDate =
      typeof entry.uploadDate === 'string' && entry.uploadDate.trim()
        ? entry.uploadDate.trim()
        : undefined
    const rawAppId = entry.steamAppId ?? entry.appid
    const steamAppId =
      rawAppId !== undefined && Number.isFinite(Number(rawAppId)) && Number(rawAppId) > 0
        ? Number(rawAppId)
        : undefined

    const item: ResourceDownload = {
      title,
      uris,
      provider: provider.label,
      providerId: provider.id,
    }
    if (uriGroups.length > 0) item.uriGroups = uriGroups
    if (uploadDate !== undefined) item.uploadDate = uploadDate
    if (fileSize !== undefined) item.fileSize = fileSize
    if (sizeNote !== undefined) item.sizeNote = sizeNote
    if (steamAppId !== undefined) item.steamAppId = steamAppId

    out.push(item)
  }

  return out
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 45000): Promise<unknown> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

async function fetchRemoteWithFallbacks(
  url: string,
): Promise<{ data: unknown; via: NonNullable<ProviderStatus['via']> }> {
  if (isTauri()) {
    const raw = await tauriInvoke<string>('fetch_remote_json', { url })
    const data: unknown = JSON.parse(raw)
    if (extractEntries(data).length > 0) {
      return { data, via: 'direct' }
    }
    throw new Error('direct: empty payload')
  }
  const strategies: { via: NonNullable<ProviderStatus['via']>; target: string; timeout: number }[] = [
    {
      via: 'proxy',
      target: `/api/proxy?target=resource&url=${encodeURIComponent(url)}`,
      timeout: 50000,
    },
    {
      via: 'direct',
      target: url,
      timeout: 35000,
    },
    {
      via: 'corsproxy',
      target: `https://corsproxy.io/?url=${encodeURIComponent(url)}`,
      timeout: 35000,
    },
    {
      via: 'allorigins',
      target: `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
      timeout: 35000,
    },
  ]

  const errors: string[] = []
  for (const s of strategies) {
    try {
      const data = await fetchJsonWithTimeout(s.target, s.timeout)
      if (extractEntries(data).length > 0) {
        return { data, via: s.via }
      }
      errors.push(`${s.via}: empty payload`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'failed'
      errors.push(`${s.via}: ${msg}`)
    }
  }
  throw new Error(errors.join(' | '))
}

export async function saveLocalResourceFile(
  file: File,
  customLabel?: string,
): Promise<{ id: string; label: string; count: number }> {
  const text = await file.text()
  const parsed: unknown = JSON.parse(text)
  const detectedName =
    parsed && typeof parsed === 'object' && typeof (parsed as Record<string, unknown>).name === 'string'
      ? String((parsed as Record<string, unknown>).name).trim()
      : ''
  const label = customLabel?.trim() || detectedName || file.name.replace(/\.json$/i, '')
  const id = useSettings.getState().addProvider({
    label,
    url: `local://${file.name}`,
    enabled: true,
    isLocal: true,
  })
  const normalized = normalizeEntries(parsed, { id, label })
  if (normalized.length === 0) {
    useSettings.getState().removeProvider(id)
    throw new Error('No valid download entries found in this JSON file.')
  }
  const now = Date.now()
  await idbSet(`${CACHE_PREFIX}${id}`, { at: now, value: normalized, via: 'local' as const })
  memoryCache.set(id, { at: now, value: normalized, via: 'local' })
  useSettings.getState().updateProvider(id, { entryCount: normalized.length })
  statusMap.set(id, {
    providerId: id,
    label,
    url: `local://${file.name}`,
    status: 'ok',
    count: normalized.length,
    via: 'local',
    updatedAt: now,
  })
  return { id, label, count: normalized.length }
}

export async function removeProviderAndCache(id: string): Promise<void> {
  memoryCache.delete(id)
  statusMap.delete(id)
  await idbDel(`${CACHE_PREFIX}${id}`)
  useSettings.getState().removeProvider(id)
}

export async function clearAllResourceCaches(): Promise<void> {
  memoryCache.clear()
  statusMap.clear()
  await idbClearByPrefix(CACHE_PREFIX)
}

export async function fetchProvider(
  provider: ResourceProvider,
  forceRefresh = false,
): Promise<ResourceDownload[]> {
  const now = Date.now()
  statusMap.set(provider.id, {
    providerId: provider.id,
    label: provider.label,
    url: provider.url,
    status: 'loading',
    count: statusMap.get(provider.id)?.count ?? 0,
  })

  if (!forceRefresh) {
    const mem = memoryCache.get(provider.id)
    if (mem && (provider.isLocal || now - mem.at < CACHE_TTL_MS)) {
      statusMap.set(provider.id, {
        providerId: provider.id,
        label: provider.label,
        url: provider.url,
        status: 'ok',
        count: mem.value.length,
        via: mem.via,
        updatedAt: mem.at,
      })
      return mem.value
    }

    const stored = await idbGet<{
      at: number
      value: ResourceDownload[]
      via?: ProviderStatus['via']
    }>(`${CACHE_PREFIX}${provider.id}`)
    if (stored && Array.isArray(stored.value) && (provider.isLocal || now - stored.at < CACHE_TTL_MS)) {
      memoryCache.set(provider.id, { at: stored.at, value: stored.value, via: stored.via ?? 'cache' })
      statusMap.set(provider.id, {
        providerId: provider.id,
        label: provider.label,
        url: provider.url,
        status: 'ok',
        count: stored.value.length,
        via: provider.isLocal ? 'local' : 'cache',
        updatedAt: stored.at,
      })
      return stored.value
    }
  }

  if (provider.isLocal) {
    const err = 'Local file cache missing — please re-upload the JSON file.'
    statusMap.set(provider.id, {
      providerId: provider.id,
      label: provider.label,
      url: provider.url,
      status: 'error',
      count: 0,
      error: err,
    })
    throw new Error(err)
  }

  try {
    const { data, via } = await fetchRemoteWithFallbacks(provider.url)
    const normalized = normalizeEntries(data, { id: provider.id, label: provider.label })
    memoryCache.set(provider.id, { at: now, value: normalized, via })
    await idbSet(`${CACHE_PREFIX}${provider.id}`, { at: now, value: normalized, via })
    useSettings.getState().updateProvider(provider.id, { entryCount: normalized.length })
    statusMap.set(provider.id, {
      providerId: provider.id,
      label: provider.label,
      url: provider.url,
      status: 'ok',
      count: normalized.length,
      via,
      updatedAt: now,
    })
    return normalized
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load resource feed'
    statusMap.set(provider.id, {
      providerId: provider.id,
      label: provider.label,
      url: provider.url,
      status: 'error',
      count: 0,
      error: msg,
    })
    throw err
  }
}

export interface FetchAllResult {
  downloads: ResourceDownload[]
  statuses: ProviderStatus[]
  failedCount: number
  succeededCount: number
}

export async function fetchAllResources(forceRefresh = false): Promise<FetchAllResult> {
  const { resources } = useSettings.getState()
  const enabled = resources.providers.filter((p) => p.enabled)
  if (enabled.length === 0) {
    return { downloads: [], statuses: [], failedCount: 0, succeededCount: 0 }
  }

  const results = await Promise.allSettled(enabled.map((p) => fetchProvider(p, forceRefresh)))
  const downloads: ResourceDownload[] = []
  let failedCount = 0
  let succeededCount = 0

  for (const r of results) {
    if (r.status === 'fulfilled') {
      succeededCount += 1
      downloads.push(...r.value)
    } else {
      failedCount += 1
    }
  }

  const statuses = enabled.map(
    (p) =>
      statusMap.get(p.id) ?? {
        providerId: p.id,
        label: p.label,
        url: p.url,
        status: 'idle' as const,
        count: 0,
      },
  )

  return { downloads, statuses, failedCount, succeededCount }
}

const ROMAN_MAP: Record<string, string> = {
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

const STOP_WORDS = new Set([
  'the',
  'and',
  'of',
  'a',
  'an',
  'free',
  'download',
  'repack',
  'fitgirl',
  'dodi',
  'voices38',
  'onlinefix',
  'steamrip',
  'edition',
  'complete',
  'ultimate',
  'deluxe',
  'digital',
  'bundle',
  'premium',
  'goty',
  'enhanced',
  'legacy',
  'definitive',
  'remastered',
  'remake',
  'director',
  'cut',
  'build',
  'version',
  'update',
  'dlc',
  'dlcs',
  'bonus',
  'content',
  'multi',
  'multiplayer',
  'pc',
  'recompiled',
  'fast',
  'install',
])

export function normalizeTitle(input: string): string {
  return input
    .toLowerCase()
    .replace(/\bgta\b/g, 'grand theft auto')
    .replace(/\brdr\s*2\b/g, 'red dead redemption 2')
    .replace(/\bcs\s*2\b/g, 'counter strike 2')
    .replace(/\bbg\s*3\b/g, 'baldurs gate 3')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/free download/gi, ' ')
    .replace(/\bmulti\d+\b/gi, ' ')
    .replace(/\bv\d+(\.\d+)*\b/gi, ' ')
    .replace(/\b\d+\.\d+(?:\.\d+)*\b/g, ' ')
    .replace(/\bbuild\s*\d+(\.\d+)*\b/gi, ' ')
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => ROMAN_MAP[tok] ?? tok)
    .join(' ')
}

function coreTokens(input: string): string[] {
  return normalizeTitle(input)
    .split(' ')
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w))
}

export function matchDownloads(game: SteamGame, all: ResourceDownload[]): ResourceDownload[] {
  const gameNorm = normalizeTitle(game.name)
  const gameTokens = coreTokens(game.name)
  if (!gameNorm || gameTokens.length === 0) return []

  const results: ResourceDownload[] = []
  const seen = new Set<string>()

  for (const d of all) {
    let matched = false
    if (d.steamAppId && d.steamAppId === game.steam_appid) {
      matched = true
    } else {
      const dlNorm = normalizeTitle(d.title)
      if (dlNorm.includes(gameNorm)) {
        matched = true
      } else {
        const dlTokens = new Set(coreTokens(d.title))
        if (gameTokens.every((t) => dlTokens.has(t))) {
          matched = true
        }
      }
    }

    if (matched) {
      const key = `${d.providerId}:${d.title}`
      if (!seen.has(key)) {
        seen.add(key)
        results.push(d)
      }
    }
  }

  return results
}
