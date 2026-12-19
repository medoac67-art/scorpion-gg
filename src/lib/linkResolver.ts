import { isTauri, openExternalUrl } from './runtime'

export interface ResolvedFile {
  url: string
  name?: string
  size?: number
  sizeLabel?: string
}

export interface ResolveResult {
  ok: boolean
  direct: boolean
  host: string
  files?: ResolvedFile[]
  reason?: string
  fallbackUrl: string
}

export interface HostInfo {
  id: string
  name: string
  mode: 'magnet' | 'direct' | 'auto' | 'manual'
}

const DIRECT_EXT_RE = /\.(torrent|zip|rar|7z|iso|exe|msi|bin|tar|gz|xz|z0\d|r0\d|part\d+\.rar)$/i

const resolveCache = new Map<string, { result: ResolveResult; expiresAt: number }>()
const CACHE_TTL_MS = 10 * 60 * 1000

export function identifyHost(rawUrl: string): HostInfo {
  const trimmed = rawUrl.trim()
  if (trimmed.startsWith('magnet:')) {
    return { id: 'magnet', name: 'Magnet', mode: 'magnet' }
  }

  let host = ''
  let path = ''
  try {
    const parsed = new URL(trimmed)
    host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    path = parsed.pathname.toLowerCase()
  } catch {
    return { id: 'link', name: 'Link', mode: 'manual' }
  }

  if (path.endsWith('.torrent')) {
    return { id: 'torrent', name: 'Torrent', mode: 'direct' }
  }
  if (DIRECT_EXT_RE.test(path)) {
    return { id: 'direct', name: 'Direct', mode: 'direct' }
  }
  if (host.includes('gofile.io')) {
    return { id: 'gofile', name: 'GoFile', mode: 'auto' }
  }
  if (host.includes('fuckingfast.co')) {
    return { id: 'fuckingfast', name: 'FuckingFast', mode: 'auto' }
  }
  if (host.includes('bzzhr.to') || host.includes('buzzheavier.com')) {
    return { id: 'buzzheavier', name: 'Buzzheavier', mode: 'auto' }
  }
  if (host.includes('datanodes.to')) {
    return { id: 'datanodes', name: 'DataNodes', mode: 'auto' }
  }
  if (host.includes('fileditch')) {
    return { id: 'fileditch', name: 'FileDitch', mode: 'auto' }
  }
  if (host.includes('vikingfile.com')) {
    return { id: 'vikingfile', name: 'VikingFile', mode: 'auto' }
  }
  if (host.includes('filekeeper.net')) {
    return { id: 'filekeeper', name: 'FileKeeper', mode: 'auto' }
  }
  if (host.includes('mega.nz') || host.includes('mega.co.nz')) {
    return { id: 'mega', name: 'MEGA', mode: 'manual' }
  }
  if (host.includes('megadb.net')) {
    return { id: 'megadb', name: 'MegaDB', mode: 'manual' }
  }
  if (host.includes('1fichier.com')) {
    return { id: '1fichier', name: '1Fichier', mode: 'manual' }
  }

  return { id: host || 'link', name: host || 'Mirror', mode: 'auto' }
}

export function formatBytes(bytes?: number): string | undefined {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return undefined
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let val = bytes
  let i = 0
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024
    i += 1
  }
  return `${val.toFixed(val >= 10 || i === 0 ? 0 : 1)} ${units[i]}`
}

export async function resolveDirectDownload(rawUrl: string, force = false): Promise<ResolveResult> {
  const info = identifyHost(rawUrl)

  if (info.mode === 'magnet') {
    return { ok: true, direct: true, host: 'Magnet', files: [{ url: rawUrl }], fallbackUrl: rawUrl }
  }

  if (info.mode === 'direct') {
    return { ok: true, direct: true, host: 'Direct', files: [{ url: rawUrl }], fallbackUrl: rawUrl }
  }

  if (!force) {
    const cached = resolveCache.get(rawUrl)
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result
    }
  }

  if (info.id === 'mega') {
    const res: ResolveResult = {
      ok: false,
      direct: false,
      host: 'MEGA',
      reason: 'MEGA encrypts files in the browser, so the download must start on the MEGA page.',
      fallbackUrl: rawUrl,
    }
    resolveCache.set(rawUrl, { result: res, expiresAt: Date.now() + CACHE_TTL_MS })
    return res
  }

  try {
    const res = await fetch(`/api/proxy?target=resolve-download&url=${encodeURIComponent(rawUrl)}`)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    const data = (await res.json()) as ResolveResult
    if (data.ok && data.direct && data.files?.length) {
      resolveCache.set(rawUrl, { result: data, expiresAt: Date.now() + CACHE_TTL_MS })
    }
    return data
  } catch {
    return {
      ok: false,
      direct: false,
      host: info.name,
      reason: isTauri()
        ? 'Direct resolver requires the web proxy server or opening the host page.'
        : 'Could not reach the link resolver right now. You can open the host page directly.',
      fallbackUrl: rawUrl,
    }
  }
}

export function triggerDirectDownload(url: string, filename?: string): void {
  if (isTauri()) {
    void openExternalUrl(url)
    return
  }
  const a = document.createElement('a')
  a.href = url
  if (filename) a.download = filename
  a.rel = 'noopener noreferrer'
  a.target = '_blank'
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  setTimeout(() => a.remove(), 1500)
}
