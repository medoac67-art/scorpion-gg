const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}

const UPSTREAM_CATALOG = 'https://hydra-api-us-east-1.losbroxas.org'

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return {
    statusCode: status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }
}

function isSafePublicUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl)
    if (!['http:', 'https:'].includes(parsed.protocol)) return false
    const host = parsed.hostname.toLowerCase()
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^169\.254\./.test(host)
    ) {
      return false
    }
    return true
  } catch {
    return false
  }
}

async function fetchText(url, options = {}, timeoutMs = 45000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json, text/plain, */*',
        ...(options.headers || {}),
      },
    })
    const text = await res.text()
    return { ok: res.ok, status: res.status, text, headers: res.headers, url: res.url }
  } finally {
    clearTimeout(timer)
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        ...(options.headers || {}),
      },
    })
  } finally {
    clearTimeout(timer)
  }
}

function hasDirectFileExtension(rawUrl) {
  try {
    const p = new URL(rawUrl).pathname.toLowerCase()
    return /\.(zip|rar|7z|iso|exe|msi|bin|tar|gz|xz|z0\d|r0\d|part\d+\.rar)$/i.test(p)
  } catch {
    return false
  }
}

function fileNameFromUrl(rawUrl) {
  try {
    const parts = new URL(rawUrl).pathname.split('/').filter(Boolean)
    return parts.length ? decodeURIComponent(parts[parts.length - 1]) : undefined
  } catch {
    return undefined
  }
}

async function resolveGofile(rawUrl) {
  const match = rawUrl.match(/gofile\.io\/d\/([A-Za-z0-9]+)/i)
  if (!match) {
    return {
      ok: false,
      direct: false,
      host: 'GoFile',
      reason: 'Could not read GoFile folder ID from this link.',
      fallbackUrl: rawUrl,
    }
  }
  const contentId = match[1]

  const accRes = await fetchText(
    'https://api.gofile.io/accounts',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' },
    12000,
  )
  let token = ''
  try {
    const accJson = JSON.parse(accRes.text)
    token = accJson?.data?.token || ''
  } catch {
    token = ''
  }

  if (!token) {
    return {
      ok: false,
      direct: false,
      host: 'GoFile',
      reason: 'GoFile did not issue a guest token right now. Try again or open the host page.',
      fallbackUrl: rawUrl,
    }
  }

  const infoRes = await fetchText(
    `https://api.gofile.io/contents/${encodeURIComponent(contentId)}?wt=4fd6sg89d7s6`,
    { headers: { Authorization: `Bearer ${token}` } },
    15000,
  )

  let info
  try {
    info = JSON.parse(infoRes.text)
  } catch {
    info = null
  }

  if (!info || info.status !== 'ok' || !info.data) {
    return {
      ok: false,
      direct: false,
      host: 'GoFile',
      reason: info?.status === 'error-notFound'
        ? 'This GoFile link is no longer available.'
        : 'GoFile blocked automated access or requires a password.',
      fallbackUrl: rawUrl,
    }
  }

  const data = info.data
  const files = []

  if (data.type === 'file' && data.link) {
    files.push({
      url: data.link,
      name: data.name || fileNameFromUrl(data.link),
      size: typeof data.size === 'number' ? data.size : undefined,
    })
  } else if (data.children && typeof data.children === 'object') {
    for (const child of Object.values(data.children)) {
      if (child && child.type === 'file' && child.link) {
        files.push({
          url: child.link,
          name: child.name || fileNameFromUrl(child.link),
          size: typeof child.size === 'number' ? child.size : undefined,
        })
      }
    }
  }

  if (files.length === 0) {
    return {
      ok: false,
      direct: false,
      host: 'GoFile',
      reason: 'No direct files were found inside this GoFile link.',
      fallbackUrl: rawUrl,
    }
  }

  return {
    ok: true,
    direct: true,
    host: 'GoFile',
    files,
    fallbackUrl: rawUrl,
  }
}

async function resolveFuckingFast(rawUrl) {
  const res = await fetchText(
    rawUrl,
    { headers: { Accept: 'text/html,application/xhtml+xml,*/*', Referer: 'https://fuckingfast.co/' } },
    15000,
  )
  const dlMatch =
    res.text.match(/window\.open\(\s*["'](https:\/\/fuckingfast\.co\/dl\/[^"']+)["']/i) ||
    res.text.match(/href=["'](https:\/\/fuckingfast\.co\/dl\/[^"']+)["']/i) ||
    res.text.match(/(https:\/\/fuckingfast\.co\/dl\/[A-Za-z0-9_\-./]+)/i)

  if (!dlMatch) {
    return {
      ok: false,
      direct: false,
      host: 'FuckingFast',
      reason: 'Direct link not found (file may have expired or been rate-limited).',
      fallbackUrl: rawUrl,
    }
  }

  const titleMatch = res.text.match(/<title[^>]*>([^<]+)<\/title>/i)
  const sizeMatch = res.text.match(/Size:\s*([^<\n]+)/i)
  const name = titleMatch ? titleMatch[1].replace(/\s*[-|].*$/, '').trim() : fileNameFromUrl(dlMatch[1])

  return {
    ok: true,
    direct: true,
    host: 'FuckingFast',
    files: [{ url: dlMatch[1], name, sizeLabel: sizeMatch?.[1]?.trim() }],
    fallbackUrl: rawUrl,
  }
}

async function resolveBuzzheavier(rawUrl) {
  const cleanUrl = rawUrl.replace(/#.*$/, '').replace(/\/+$/, '')
  const dlEndpoint = `${cleanUrl}/download`
  const res = await fetchWithTimeout(
    dlEndpoint,
    {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'HX-Request': 'true',
        'HX-Current-URL': cleanUrl,
        Referer: cleanUrl,
        Accept: '*/*',
      },
    },
    15000,
  )

  const redirectTarget = res.headers.get('hx-redirect') || res.headers.get('location')
  if (redirectTarget) {
    const absoluteUrl = new URL(redirectTarget, cleanUrl).toString()
    if (isSafePublicUrl(absoluteUrl)) {
      return {
        ok: true,
        direct: true,
        host: 'Buzzheavier',
        files: [{ url: absoluteUrl, name: fileNameFromUrl(absoluteUrl) }],
        fallbackUrl: rawUrl,
      }
    }
  }

  // Fallback: inspect landing HTML for direct link
  const page = await fetchText(cleanUrl, { headers: { Accept: 'text/html,*/*' } }, 12000)
  const hrefMatch = page.text.match(/href=["'](https?:\/\/[^"']+\.(?:zip|rar|7z|iso|exe|bin)[^"']*)["']/i)
  if (hrefMatch && isSafePublicUrl(hrefMatch[1])) {
    return {
      ok: true,
      direct: true,
      host: 'Buzzheavier',
      files: [{ url: hrefMatch[1], name: fileNameFromUrl(hrefMatch[1]) }],
      fallbackUrl: rawUrl,
    }
  }

  return {
    ok: false,
    direct: false,
    host: 'Buzzheavier',
    reason: 'Host did not return a direct redirect (may require opening the page in a browser).',
    fallbackUrl: rawUrl,
  }
}

async function resolveDataNodes(rawUrl) {
  const parsed = new URL(rawUrl)
  const code = parsed.pathname.split('/').filter(Boolean)[0]
  if (!code) {
    return {
      ok: false,
      direct: false,
      host: 'DataNodes',
      reason: 'Could not determine file ID from DataNodes link.',
      fallbackUrl: rawUrl,
    }
  }

  const page = await fetchText(rawUrl, { headers: { Accept: 'text/html,*/*' } }, 15000)
  if (/cf-challenge|turnstile|captcha|g-recaptcha/i.test(page.text)) {
    return {
      ok: false,
      direct: false,
      host: 'DataNodes',
      reason: 'DataNodes requires CAPTCHA/verification on its page before downloading.',
      fallbackUrl: rawUrl,
    }
  }

  const directMatch = page.text.match(/href=["'](https?:\/\/[^"']*datanodes[^"']*\/d\/[^"']+)["']/i)
  if (directMatch && isSafePublicUrl(directMatch[1])) {
    return {
      ok: true,
      direct: true,
      host: 'DataNodes',
      files: [{ url: directMatch[1], name: fileNameFromUrl(directMatch[1]) }],
      fallbackUrl: rawUrl,
    }
  }

  const formBody = new URLSearchParams({
    op: 'download2',
    id: code,
    rand: '',
    referer: rawUrl,
    method_free: 'Free Download',
    method_premium: '',
  })

  const postRes = await fetchWithTimeout(
    rawUrl,
    {
      method: 'POST',
      redirect: 'manual',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Referer: rawUrl,
        Origin: parsed.origin,
      },
      body: formBody.toString(),
    },
    15000,
  )

  const loc = postRes.headers.get('location')
  if (loc && /^https?:\/\//i.test(loc) && isSafePublicUrl(loc)) {
    return {
      ok: true,
      direct: true,
      host: 'DataNodes',
      files: [{ url: loc, name: fileNameFromUrl(loc) }],
      fallbackUrl: rawUrl,
    }
  }

  const postText = await postRes.text().catch(() => '')
  const btnMatch = postText.match(/href=["'](https?:\/\/[^"']+\.(?:zip|rar|7z|iso|exe|bin)[^"']*)["']/i)
  if (btnMatch && isSafePublicUrl(btnMatch[1])) {
    return {
      ok: true,
      direct: true,
      host: 'DataNodes',
      files: [{ url: btnMatch[1], name: fileNameFromUrl(btnMatch[1]) }],
      fallbackUrl: rawUrl,
    }
  }

  return {
    ok: false,
    direct: false,
    host: 'DataNodes',
    reason: 'DataNodes requires opening the page to complete its download step.',
    fallbackUrl: rawUrl,
  }
}

async function resolveGenericHtmlHost(rawUrl, hostLabel) {
  const headRes = await fetchWithTimeout(rawUrl, { method: 'HEAD', redirect: 'follow' }, 10000).catch(() => null)
  if (headRes) {
    const disposition = headRes.headers.get('content-disposition') || ''
    const ctype = headRes.headers.get('content-type') || ''
    if (/attachment/i.test(disposition) || (!/text\/html/i.test(ctype) && ctype && !/json/i.test(ctype))) {
      return {
        ok: true,
        direct: true,
        host: hostLabel,
        files: [{ url: headRes.url || rawUrl, name: fileNameFromUrl(headRes.url || rawUrl) }],
        fallbackUrl: rawUrl,
      }
    }
  }

  const page = await fetchText(rawUrl, { headers: { Accept: 'text/html,*/*', Referer: rawUrl } }, 15000)
  if (/cf-challenge|turnstile|g-recaptcha|hcaptcha|Please wait/i.test(page.text)) {
    return {
      ok: false,
      direct: false,
      host: hostLabel,
      reason: `${hostLabel} requires a wait timer or verification on its page before starting the download.`,
      fallbackUrl: rawUrl,
    }
  }

  const candidates = [
    ...page.text.matchAll(/href=["'](https?:\/\/[^"']+\.(?:zip|rar|7z|iso|exe|bin|tar\.gz)[^"']*)["']/gi),
    ...page.text.matchAll(/data-url=["'](https?:\/\/[^"']+)["']/gi),
  ]

  for (const m of candidates) {
    if (isSafePublicUrl(m[1])) {
      return {
        ok: true,
        direct: true,
        host: hostLabel,
        files: [{ url: m[1], name: fileNameFromUrl(m[1]) }],
        fallbackUrl: rawUrl,
      }
    }
  }

  return {
    ok: false,
    direct: false,
    host: hostLabel,
    reason: `${hostLabel} does not expose an unauthenticated direct link. Open the page to click Download.`,
    fallbackUrl: rawUrl,
  }
}

async function resolveDownloadUrl(rawUrl) {
  if (!isSafePublicUrl(rawUrl)) {
    return {
      ok: false,
      direct: false,
      host: 'Unknown',
      reason: 'Invalid or unsupported URL.',
      fallbackUrl: rawUrl,
    }
  }

  const host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, '')

  // MEGA uses client-side end-to-end encryption — server cannot extract plaintext direct stream
  if (host === 'mega.nz' || host === 'mega.co.nz') {
    return {
      ok: false,
      direct: false,
      host: 'MEGA',
      reason: 'MEGA encrypts files end-to-end in the browser, so it cannot be converted into a plain direct link.',
      fallbackUrl: rawUrl,
    }
  }

  // Already a direct binary/archive link
  if (hasDirectFileExtension(rawUrl)) {
    return {
      ok: true,
      direct: true,
      host: 'Direct',
      files: [{ url: rawUrl, name: fileNameFromUrl(rawUrl) }],
      fallbackUrl: rawUrl,
    }
  }

  if (host.includes('gofile.io')) return resolveGofile(rawUrl)
  if (host.includes('fuckingfast.co')) return resolveFuckingFast(rawUrl)
  if (host.includes('bzzhr.to') || host.includes('buzzheavier.com')) return resolveBuzzheavier(rawUrl)
  if (host.includes('datanodes.to')) return resolveDataNodes(rawUrl)
  if (host.includes('megadb.net')) return resolveGenericHtmlHost(rawUrl, 'MegaDB')
  if (host.includes('fileditch')) return resolveGenericHtmlHost(rawUrl, 'FileDitch')
  if (host.includes('vikingfile.com')) return resolveGenericHtmlHost(rawUrl, 'VikingFile')
  if (host.includes('filekeeper.net')) return resolveGenericHtmlHost(rawUrl, 'FileKeeper')
  if (host.includes('1fichier.com')) return resolveGenericHtmlHost(rawUrl, '1Fichier')

  return resolveGenericHtmlHost(rawUrl, host)
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' }
  }

  const q = event.queryStringParameters || {}
  const target = (q.target || '').toLowerCase()

  try {
    // Direct download link resolver (v7.1)
    if (target === 'resolve-download') {
      const rawUrl = (q.url || '').trim()
      if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
        return jsonResponse({ ok: false, direct: false, reason: 'Invalid URL' }, 400)
      }
      const result = await resolveDownloadUrl(rawUrl)
      return jsonResponse(result, 200, { 'Cache-Control': 'no-store' })
    }

    // Live catalogue category feed (hot / weekly / achievements)
    if (target === 'catalogue') {
      const category = ['hot', 'weekly', 'achievements'].includes((q.category || '').toLowerCase())
        ? q.category.toLowerCase()
        : 'hot'
      const take = Math.min(48, Math.max(1, Number(q.take) || 12))
      const skip = Math.max(0, Number(q.skip) || 0)
      const url = `${UPSTREAM_CATALOG}/catalogue/${category}?take=${take}&skip=${skip}`
      const out = await fetchText(url, {}, 20000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=300',
      })
    }

    // Live full catalogue search (server-side pagination across all games)
    if (target === 'catalogue-search') {
      const payload = event.body || '{}'
      const out = await fetchText(
        `${UPSTREAM_CATALOG}/catalogue/search`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        },
        25000,
      )
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=120',
      })
    }

    // Live community reviews, ratings & likes
    if (target === 'reviews') {
      const shop = (q.shop || 'steam').replace(/[^a-z0-9_-]/gi, '')
      const objectId = (q.objectId || '').replace(/[^a-z0-9_-]/gi, '')
      if (!objectId) return jsonResponse({ error: 'Invalid objectId' }, 400)
      const take = Math.min(50, Math.max(1, Number(q.take) || 20))
      const skip = Math.max(0, Number(q.skip) || 0)
      const sortBy = (q.sortBy || 'newest').replace(/[^a-z0-9_-]/gi, '')
      const url = `${UPSTREAM_CATALOG}/games/${shop}/${objectId}/reviews?take=${take}&skip=${skip}&sortBy=${sortBy}`
      const out = await fetchText(url, {}, 15000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=180',
      })
    }

    if (target === 'catalogue-genres') {
      const out = await fetchText(`${UPSTREAM_CATALOG}/catalogue/steam/genres?language=en`, {}, 15000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=3600',
      })
    }

    if (target === 'catalogue-tags') {
      const out = await fetchText(`${UPSTREAM_CATALOG}/catalogue/steam/tags?language=en`, {}, 15000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=3600',
      })
    }

    if (target === 'steam-applist') {
      const apiKey = (q.key || '').trim()
      const lastAppId = (q.last_appid || '0').trim()
      const maxResults = Math.min(50000, Math.max(1000, Number(q.max_results) || 50000))

      if (apiKey) {
        const url = `https://api.steampowered.com/IStoreService/GetAppList/v1/?key=${encodeURIComponent(apiKey)}&include_games=true&include_dlc=false&include_software=false&include_videos=false&include_hardware=false&max_results=${maxResults}&last_appid=${encodeURIComponent(lastAppId)}`
        const out = await fetchText(url, {}, 35000)
        return jsonResponse(out.text, out.status, { 'Cache-Control': 'public, max-age=3600' })
      }

      const out = await fetchText('https://api.steampowered.com/ISteamApps/GetAppList/v2/', {}, 35000)
      return jsonResponse(out.text, out.status, { 'Cache-Control': 'public, max-age=3600' })
    }

    if (target === 'steam-search') {
      const term = (q.term || '').trim()
      if (!term) return jsonResponse({ items: [] })
      const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(term)}&l=english&cc=US`
      const out = await fetchText(url, {}, 15000)
      return jsonResponse(out.text, out.status, { 'Cache-Control': 'public, max-age=600' })
    }

    if (target === 'steam-details') {
      const appid = (q.appid || '').trim()
      if (!/^\d+$/.test(appid)) return jsonResponse({ error: 'Invalid appid' }, 400)
      const url = `https://store.steampowered.com/api/appdetails?appids=${appid}&l=english&cc=US`
      const out = await fetchText(url, {}, 15000)
      return jsonResponse(out.text, out.status, { 'Cache-Control': 'public, max-age=3600' })
    }

    if (target === 'steamspy') {
      const page = Math.max(0, Number(q.page) || 0)
      const url = `https://steamspy.com/api.php?request=all&page=${page}`
      const out = await fetchText(url, {}, 30000)
      return jsonResponse(out.text, out.status, { 'Cache-Control': 'public, max-age=3600' })
    }

    if (target === 'resource') {
      const rawUrl = (q.url || '').trim()
      if (!rawUrl || !/^https?:\/\//i.test(rawUrl) || !isSafePublicUrl(rawUrl)) {
        return jsonResponse({ error: 'Invalid resource URL' }, 400)
      }
      const out = await fetchText(rawUrl, {}, 50000)
      return jsonResponse(out.text, out.status, { 'Cache-Control': 'public, max-age=600' })
    }

    return jsonResponse({ error: 'Unknown target' }, 400)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Proxy fetch failed'
    return jsonResponse({ error: message }, 502)
  }
}
