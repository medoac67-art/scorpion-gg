const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
}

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

async function fetchText(url, timeoutMs = 45000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'application/json, text/plain, */*',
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
    if (target === 'steam-applist') {
      const apiKey = (q.key || '').trim()
      const lastAppId = (q.last_appid || '0').trim()
      const maxResults = Math.min(50000, Math.max(1000, Number(q.max_results) || 50000))

      if (apiKey) {
        const url = `https://api.steampowered.com/IStoreService/GetAppList/v1/?key=${encodeURIComponent(apiKey)}&include_games=true&include_dlc=false&include_software=false&include_videos=false&include_hardware=false&max_results=${maxResults}&last_appid=${encodeURIComponent(lastAppId)}`
        const out = await fetchText(url, 35000)
        return jsonResponse(out.text, out.status, {
          'Cache-Control': 'public, max-age=3600',
        })
      }

      const out = await fetchText('https://api.steampowered.com/ISteamApps/GetAppList/v2/', 35000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=3600',
      })
    }

    if (target === 'steam-search') {
      const term = (q.term || '').trim()
      if (!term) return jsonResponse({ items: [] })
      const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(term)}&l=english&cc=US`
      const out = await fetchText(url, 15000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=600',
      })
    }

    if (target === 'steam-details') {
      const appid = (q.appid || '').trim()
      if (!/^\d+$/.test(appid)) return jsonResponse({ error: 'Invalid appid' }, 400)
      const url = `https://store.steampowered.com/api/appdetails?appids=${appid}&l=english&cc=US`
      const out = await fetchText(url, 15000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=3600',
      })
    }

    if (target === 'steam-featured') {
      const out = await fetchText(
        'https://store.steampowered.com/api/featuredcategories/?cc=US&l=english',
        15000,
      )
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=1800',
      })
    }

    if (target === 'steamspy') {
      const page = Math.max(0, Number(q.page) || 0)
      const url = `https://steamspy.com/api.php?request=all&page=${page}`
      const out = await fetchText(url, 30000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=3600',
      })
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
      const out = await fetchText(rawUrl, 50000)
      return jsonResponse(out.text, out.status, {
        'Cache-Control': 'public, max-age=600',
      })
    }

    return jsonResponse({ error: 'Unknown target' }, 400)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Proxy fetch failed'
    return jsonResponse({ error: message }, 502)
  }
}
