const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}

const UPSTREAM_CATALOG = 'https://hydra-api-us-east-1.losbroxas.org'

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

async function fetchText(url, options = {}, timeoutMs = 45000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'application/json, text/plain, */*',
        ...(options.headers || {}),
      },
    })
    const text = await res.text()
    return { ok: res.ok, status: res.status, text }
  } finally {
    clearTimeout(timer)
  }
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' }
  }

  const q = event.queryStringParameters || {}
  const target = (q.target || '').toLowerCase()

  try {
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
      if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
        return jsonResponse({ error: 'Invalid resource URL' }, 400)
      }
      const parsed = new URL(rawUrl)
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return jsonResponse({ error: 'Unsupported protocol' }, 400)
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
