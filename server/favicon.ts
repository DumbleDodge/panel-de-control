import http from 'node:http'
import https from 'node:https'
import { URL } from 'node:url'

interface FaviconResult {
  contentType: string
  body: Buffer
}

interface RawResponse {
  statusCode: number
  headers: http.IncomingHttpHeaders
  body: Buffer
}

const MAX_BODY_BYTES = 5 * 1024 * 1024
const CACHE_TTL_OK_MS = 24 * 60 * 60 * 1000
const CACHE_TTL_FAIL_MS = 5 * 60 * 1000

const cache = new Map<string, { result: FaviconResult | null; expires: number }>()

function requestOnce(url: string, timeoutMs = 5000): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    let parsed: URL
    try {
      parsed = new URL(url)
    } catch {
      reject(new Error('URL inválida'))
      return
    }
    const client = parsed.protocol === 'https:' ? https : http

    const req = client.get(
      parsed,
      { timeout: timeoutMs, rejectUnauthorized: false, headers: { 'User-Agent': 'panel-de-control-favicon' } },
      (res) => {
        const chunks: Buffer[] = []
        let total = 0
        res.on('data', (chunk: Buffer) => {
          total += chunk.length
          if (total > MAX_BODY_BYTES) {
            req.destroy(new Error('Respuesta demasiado grande'))
            return
          }
          chunks.push(chunk)
        })
        res.on('end', () => resolve({ statusCode: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) }))
      },
    )
    req.on('timeout', () => req.destroy(new Error('Tiempo de espera agotado')))
    req.on('error', reject)
  })
}

async function fetchFollowingRedirects(url: string, maxRedirects = 3): Promise<RawResponse & { finalUrl: string }> {
  let current = url
  for (let i = 0; i <= maxRedirects; i++) {
    const res = await requestOnce(current)
    const location = res.headers.location
    if ([301, 302, 303, 307, 308].includes(res.statusCode) && location) {
      current = new URL(location, current).toString()
      continue
    }
    return { ...res, finalUrl: current }
  }
  throw new Error('Demasiadas redirecciones')
}

const ICON_LINK_REGEX = /<link\s+[^>]*rel=["'](?:shortcut icon|icon|apple-touch-icon(?:-precomposed)?)["'][^>]*>/gi
const HREF_REGEX = /href=["']([^"']+)["']/i

async function resolveFavicon(targetUrl: string): Promise<FaviconResult | null> {
  const pageRes = await fetchFollowingRedirects(targetUrl)
  const html = pageRes.body.toString('utf-8').slice(0, 200_000)

  let iconHref: string | null = null
  for (const tag of html.match(ICON_LINK_REGEX) ?? []) {
    const hrefMatch = tag.match(HREF_REGEX)
    if (hrefMatch) {
      iconHref = hrefMatch[1]
      break
    }
  }

  const candidates = [
    iconHref ? new URL(iconHref, pageRes.finalUrl).toString() : null,
    new URL('/favicon.ico', pageRes.finalUrl).toString(),
  ].filter((candidate): candidate is string => Boolean(candidate))

  for (const candidate of candidates) {
    try {
      const iconRes = await fetchFollowingRedirects(candidate)
      if (iconRes.statusCode < 400 && iconRes.body.length > 0) {
        return { contentType: iconRes.headers['content-type'] ?? 'image/x-icon', body: iconRes.body }
      }
    } catch {
      // Try the next candidate.
    }
  }

  return null
}

export async function fetchFavicon(targetUrl: string): Promise<FaviconResult | null> {
  const cached = cache.get(targetUrl)
  if (cached && cached.expires > Date.now()) return cached.result

  let result: FaviconResult | null
  try {
    result = await resolveFavicon(targetUrl)
  } catch {
    result = null
  }

  cache.set(targetUrl, { result, expires: Date.now() + (result ? CACHE_TTL_OK_MS : CACHE_TTL_FAIL_MS) })
  return result
}
