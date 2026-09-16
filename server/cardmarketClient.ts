import crypto from 'node:crypto'
import type { CardmarketCredentials } from './scriptsStore.ts'

export class CardmarketError extends Error {}

function oauthEncode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
}

function buildAuthHeader(method: string, url: string, credentials: CardmarketCredentials): string {
  const urlObj = new URL(url)
  const baseUrl = `${urlObj.origin}${urlObj.pathname}`

  const oauthParams: Record<string, string> = {
    oauth_consumer_key: credentials.appToken,
    oauth_token: credentials.accessToken,
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_version: '1.0',
  }

  const queryParams: Record<string, string> = {}
  urlObj.searchParams.forEach((value, key) => {
    queryParams[key] = value
  })

  const allParams = { ...oauthParams, ...queryParams }
  const paramString = Object.keys(allParams)
    .sort()
    .map((key) => `${oauthEncode(key)}=${oauthEncode(allParams[key])}`)
    .join('&')

  const signatureBase = [method.toUpperCase(), oauthEncode(baseUrl), oauthEncode(paramString)].join('&')
  const signingKey = `${oauthEncode(credentials.appSecret)}&${oauthEncode(credentials.accessTokenSecret)}`
  const signature = crypto.createHmac('sha1', signingKey).update(signatureBase).digest('base64')

  const headerParams = { ...oauthParams, oauth_signature: signature }
  const headerString = Object.keys(headerParams)
    .sort()
    .map((key) => `${oauthEncode(key)}="${oauthEncode(headerParams[key as keyof typeof headerParams])}"`)
    .join(', ')

  return `OAuth ${headerString}`
}

export interface ProductPriceGuide {
  name: string
  low: number | null
  avg7: number | null
  currency: string
}

interface RawPriceGuide {
  SELL?: number
  LOW?: number
  LOWEX?: number
  AVG?: number
  AVG1?: number
  AVG7?: number
  AVG30?: number
  TREND?: number
}

interface RawProduct {
  idProduct?: number
  name?: string
  enName?: string
  priceGuide?: RawPriceGuide
}

interface RawProductResponse {
  product?: RawProduct
}

export async function fetchProductPriceGuide(credentials: CardmarketCredentials, productId: string): Promise<ProductPriceGuide> {
  const url = `https://apiv2.cardmarket.com/ws/v2.0/products/${encodeURIComponent(productId)}`
  const authHeader = buildAuthHeader('GET', url, credentials)

  const res = await fetch(url, {
    headers: { Authorization: authHeader, Accept: 'application/json' },
  })

  if (!res.ok) {
    const body = await res.text()
    throw new CardmarketError(`Cardmarket respondió ${res.status} para el producto ${productId}: ${body.slice(0, 300)}`)
  }

  let data: RawProductResponse
  try {
    data = (await res.json()) as RawProductResponse
  } catch {
    throw new CardmarketError(`Respuesta no válida (no-JSON) de Cardmarket para el producto ${productId}`)
  }

  const product = data.product
  if (!product) {
    throw new CardmarketError(`Cardmarket no devolvió datos para el producto ${productId}`)
  }

  return {
    name: product.enName ?? product.name ?? `Producto ${productId}`,
    low: product.priceGuide?.LOW ?? null,
    avg7: product.priceGuide?.AVG7 ?? null,
    currency: 'EUR',
  }
}
