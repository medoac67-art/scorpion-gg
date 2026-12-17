import type { SteamGame } from '../types/steam'
import { useSettings, type ResourceProvider } from '../store/useSettings'

export interface ResourceDownload {
  title: string
  uris: string[]
  uploadDate?: string
  fileSize?: string
  provider: string
}

type RawEntry = {
  title?: string
  uris?: string[]
  uploadDate?: string
  fileSize?: string
}

function parsePayload(data: unknown): RawEntry[] {
  if (Array.isArray(data)) return data as RawEntry[]
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    const dl = obj.downloads ?? obj.uris ?? obj.games ?? obj.items
    if (Array.isArray(dl)) return dl as RawEntry[]
    if (obj.title || obj.uris) return [obj as RawEntry]
  }
  return []
}

async function fetchProvider(provider: ResourceProvider): Promise<ResourceDownload[]> {
  const res = await fetch(provider.url)
  if (!res.ok) throw new Error(`${provider.label}: HTTP ${res.status}`)
  const data: unknown = await res.json()
  const entries = parsePayload(data)
  return entries
    .filter((e) => e && (e.title && e.uris?.length))
    .map((e) => ({
      title: String(e.title),
      uris: (e.uris ?? []).map(String),
      uploadDate: e.uploadDate ? String(e.uploadDate) : undefined,
      fileSize: e.fileSize ? String(e.fileSize) : undefined,
      provider: provider.label,
    }))
}

const cache = new Map<string, { at: number; value: ResourceDownload[] }>()

export async function fetchAllResources(): Promise<ResourceDownload[]> {
  const { resources } = useSettings.getState()
  const enabled = resources.providers.filter((p) => p.enabled)
  if (enabled.length === 0) return []
  const now = Date.now()
  const fresh = enabled.filter((p) => {
    const c = cache.get(p.id)
    return !c || now - c.at > 60_000
  })
  const results = await Promise.allSettled(fresh.map(fetchProvider))
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') cache.set(fresh[i].id, { at: now, value: r.value })
  })
  return enabled.flatMap((p) => cache.get(p.id)?.value ?? [])
}

function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/free download|download|version|build/gi, ' ')
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w.length > 1 && !/^(v\d|\d+)$/.test(w))
}

export function matchDownloads(
  game: SteamGame,
  all: ResourceDownload[],
): ResourceDownload[] {
  const name = game.name.toLowerCase()
  const gTokens = tokens(name)
  if (gTokens.length === 0) return []

  return all.filter((d) => {
    const title = d.title.toLowerCase()
    if (title.includes(name)) return true
    const tTokens = tokens(d.title)
    return gTokens.every((g) => tTokens.includes(g))
  })
}
