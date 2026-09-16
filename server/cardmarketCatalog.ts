export class CardmarketError extends Error {}

// Cardmarket's own numeric game ids, confirmed by sampling their public downloads.
export const GAME_IDS: Record<string, number> = {
  magic: 1,
  wow: 2,
  yugioh: 3,
  spoils: 5,
  pokemon: 6,
  'force-of-will': 7,
  vanguard: 8,
  'final-fantasy': 9,
  'weiss-schwarz': 10,
  dragoborne: 11,
  'my-little-pony': 12,
  'dragon-ball-super': 13,
  'star-wars-destiny': 15,
  'flesh-and-blood': 16,
  digimon: 17,
  'one-piece': 18,
  lorcana: 19,
  'battle-spirits-saga': 20,
  'star-wars-unlimited': 21,
  riftbound: 22,
}

export interface CatalogProduct {
  id: string
  name: string
  category: string
}

export interface PriceGuideEntry {
  low: number | null
  trend: number | null
  avg1: number | null
  avg7: number | null
  avg30: number | null
}

interface RawProductListResponse {
  products?: { idProduct?: number; name?: string; categoryName?: string }[]
}

interface RawPriceGuideResponse {
  priceGuides?: {
    idProduct?: number
    low?: number | null
    trend?: number | null
    avg1?: number | null
    avg7?: number | null
    avg30?: number | null
  }[]
}

interface GameCache {
  fetchedAt: number
  products: CatalogProduct[]
  priceGuide: Map<number, PriceGuideEntry>
}

const CACHE_TTL_MS = 20 * 60 * 60 * 1000 // Cardmarket republishes these once a day.
const cache = new Map<number, GameCache>()
const inflight = new Map<number, Promise<GameCache>>()

async function fetchJson<T>(url: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
  } catch (err) {
    throw new CardmarketError(`No se pudo descargar ${url}: ${err instanceof Error ? err.message : 'Error desconocido'}`)
  }
  if (!res.ok) {
    throw new CardmarketError(`Cardmarket respondió ${res.status} al descargar ${url}`)
  }
  return (await res.json()) as T
}

async function loadGameCache(idGame: number): Promise<GameCache> {
  const [priceGuideRes, singlesRes, nonSinglesRes] = await Promise.all([
    fetchJson<RawPriceGuideResponse>(`https://downloads.s3.cardmarket.com/productCatalog/priceGuide/price_guide_${idGame}.json`),
    fetchJson<RawProductListResponse>(`https://downloads.s3.cardmarket.com/productCatalog/productList/products_singles_${idGame}.json`),
    fetchJson<RawProductListResponse>(`https://downloads.s3.cardmarket.com/productCatalog/productList/products_nonsingles_${idGame}.json`),
  ])

  const priceGuide = new Map<number, PriceGuideEntry>()
  for (const entry of priceGuideRes.priceGuides ?? []) {
    if (typeof entry.idProduct !== 'number') continue
    priceGuide.set(entry.idProduct, {
      low: entry.low ?? null,
      trend: entry.trend ?? null,
      avg1: entry.avg1 ?? null,
      avg7: entry.avg7 ?? null,
      avg30: entry.avg30 ?? null,
    })
  }

  const products: CatalogProduct[] = [...(singlesRes.products ?? []), ...(nonSinglesRes.products ?? [])]
    .filter((product): product is { idProduct: number; name: string; categoryName?: string } => Boolean(product.idProduct && product.name))
    .map((product) => ({ id: String(product.idProduct), name: product.name, category: product.categoryName ?? '' }))

  return { fetchedAt: Date.now(), products, priceGuide }
}

async function getGameCache(gameSlug: string): Promise<GameCache> {
  const idGame = GAME_IDS[gameSlug]
  if (!idGame) throw new CardmarketError(`Juego desconocido: ${gameSlug}`)

  const cached = cache.get(idGame)
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) return cached

  const pending = inflight.get(idGame)
  if (pending) return pending

  const promise = loadGameCache(idGame)
    .then((result) => {
      cache.set(idGame, result)
      inflight.delete(idGame)
      return result
    })
    .catch((err) => {
      inflight.delete(idGame)
      throw err
    })
  inflight.set(idGame, promise)
  return promise
}

export async function getPriceGuideEntry(gameSlug: string, productId: string): Promise<PriceGuideEntry | null> {
  const { priceGuide } = await getGameCache(gameSlug)
  return priceGuide.get(Number(productId)) ?? null
}

export async function getProductName(gameSlug: string, productId: string): Promise<string | null> {
  const { products } = await getGameCache(gameSlug)
  return products.find((product) => product.id === productId)?.name ?? null
}

export async function searchCatalogProducts(gameSlug: string, query: string, limit = 20): Promise<CatalogProduct[]> {
  const { products } = await getGameCache(gameSlug)
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  return products
    .filter((product) => {
      const haystack = product.name.toLowerCase()
      return words.every((word) => haystack.includes(word))
    })
    .slice(0, limit)
}
