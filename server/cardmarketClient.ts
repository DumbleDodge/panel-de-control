export class CardmarketError extends Error {}

export interface ProductPriceGuide {
  name: string
  low: number | null
  trend: number | null
  currency: string
}

export interface ProductSearchResult {
  id: string
  name: string
  game: string
  code?: string
  expansion?: string
}

interface RawCardResponse {
  name?: string
  currency?: string
  prices?: {
    from?: number | null
    trend?: number | null
  }
}

interface RawSearchResponse {
  results?: {
    id?: string | number
    name?: string
    game?: string
    code?: string
    expansion?: string
  }[]
}

const REQUEST_TIMEOUT_MS = 20_000
const MAX_ATTEMPTS = 3
const RETRY_DELAY_MS = 2_000
// 502/503/504 are the "our scraper couldn't reach Cardmarket this time" family — cardmarketapi.com's
// own docs call these safe to retry, unlike 401/429 which won't fix themselves on a retry.
const RETRYABLE_STATUSES = new Set([502, 503, 504])

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function cardmarketFetch(url: URL, apiKey: string, context: string): Promise<string> {
  let lastError: Error = new CardmarketError(`No se pudo contactar con cardmarketapi.com (${context})`)

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let res: Response
    try {
      res = await fetch(url, {
        headers: { 'X-API-Key': apiKey },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (err) {
      lastError =
        err instanceof Error && err.name === 'TimeoutError'
          ? new CardmarketError(`cardmarketapi.com no respondió en ${REQUEST_TIMEOUT_MS / 1000}s (${context})`)
          : new CardmarketError(`No se pudo contactar con cardmarketapi.com: ${err instanceof Error ? err.message : 'Error desconocido'}`)
      if (attempt < MAX_ATTEMPTS) {
        await sleep(RETRY_DELAY_MS)
        continue
      }
      throw lastError
    }

    const rawBody = await res.text()

    if (!res.ok) {
      let detail = rawBody
      try {
        detail = (JSON.parse(rawBody) as { error?: string }).error ?? rawBody
      } catch {
        // rawBody wasn't JSON — use it as-is
      }
      lastError = new CardmarketError(`cardmarketapi.com respondió ${res.status} (${context}): ${detail.slice(0, 300)}`)
      if (RETRYABLE_STATUSES.has(res.status) && attempt < MAX_ATTEMPTS) {
        await sleep(RETRY_DELAY_MS)
        continue
      }
      throw lastError
    }

    return rawBody
  }

  throw lastError
}

export async function fetchProductPriceGuide(apiKey: string, productId: string): Promise<ProductPriceGuide> {
  const url = new URL(`https://cardmarketapi.com/api/v1/card/${encodeURIComponent(productId)}`)
  const rawBody = await cardmarketFetch(url, apiKey, `producto ${productId}`)

  let data: RawCardResponse
  try {
    data = JSON.parse(rawBody) as RawCardResponse
  } catch {
    throw new CardmarketError(`Respuesta no válida (no-JSON) de cardmarketapi.com para el producto ${productId}`)
  }

  return {
    name: data.name ?? `Producto ${productId}`,
    low: data.prices?.from ?? null,
    trend: data.prices?.trend ?? null,
    currency: data.currency ?? 'EUR',
  }
}

export async function searchProducts(apiKey: string, query: string, game?: string): Promise<ProductSearchResult[]> {
  const url = new URL('https://cardmarketapi.com/api/v1/search')
  url.searchParams.set('q', query)
  if (game) url.searchParams.set('game', game)

  const rawBody = await cardmarketFetch(url, apiKey, `búsqueda "${query}"`)

  let data: RawSearchResponse
  try {
    data = JSON.parse(rawBody) as RawSearchResponse
  } catch {
    throw new CardmarketError('Respuesta no válida (no-JSON) de cardmarketapi.com en la búsqueda')
  }

  return (data.results ?? [])
    .filter((result) => result.id !== undefined && result.name)
    .map((result) => ({
      id: String(result.id),
      name: result.name!,
      game: result.game ?? '',
      code: result.code,
      expansion: result.expansion,
    }))
}
