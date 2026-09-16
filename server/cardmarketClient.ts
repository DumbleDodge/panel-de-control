import type { CardmarketCredentials } from './scriptsStore.ts'

export class CardmarketError extends Error {}

export interface ProductPriceGuide {
  name: string
  low: number | null
  trend: number | null
  currency: string
}

interface RawCardResponse {
  name?: string
  currency?: string
  prices?: {
    from?: number | null
    trend?: number | null
  }
  error?: string
}

const REQUEST_TIMEOUT_MS = 20_000

export async function fetchProductPriceGuide(credentials: CardmarketCredentials, productId: string): Promise<ProductPriceGuide> {
  const url = `https://cardmarketapi.com/api/v1/card/${encodeURIComponent(productId)}`

  let res: Response
  try {
    res = await fetch(url, {
      headers: { 'X-API-Key': credentials.apiKey },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (err) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      throw new CardmarketError(`cardmarketapi.com no respondió en ${REQUEST_TIMEOUT_MS / 1000}s para el producto ${productId}`)
    }
    throw new CardmarketError(`No se pudo contactar con cardmarketapi.com: ${err instanceof Error ? err.message : 'Error desconocido'}`)
  }

  const rawBody = await res.text()

  if (!res.ok) {
    let detail = rawBody
    try {
      detail = (JSON.parse(rawBody) as { error?: string }).error ?? rawBody
    } catch {
      // rawBody wasn't JSON — use it as-is
    }
    throw new CardmarketError(`cardmarketapi.com respondió ${res.status} para el producto ${productId}: ${detail.slice(0, 300)}`)
  }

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
