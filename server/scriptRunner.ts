import { getPriceGuideEntry } from './cardmarketCatalog.ts'
import type { CardmarketPriceHistoryPoint, CardmarketProduct, RunStatus, ScriptDefinition } from './scriptsStore.ts'
import { sendTelegramMessage } from './telegramClient.ts'

export interface RunResult {
  status: RunStatus
  message: string
}

const HISTORY_RETENTION_DAYS = 90
const WEEK_AGO_WINDOW_DAYS = 2 // accept a history point 5-9 days back as "last week"

function formatEuro(value: number | null): string {
  if (value === null) return 'sin datos'
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value)
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

function recordHistory(product: CardmarketProduct, low: number | null, trend: number | null): void {
  const today = todayKey()
  const history = (product.history ?? []).filter((point) => point.date !== today)
  history.push({ date: today, low, trend })
  history.sort((a, b) => a.date.localeCompare(b.date))

  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - HISTORY_RETENTION_DAYS)
  const cutoffKey = cutoff.toISOString().slice(0, 10)
  product.history = history.filter((point) => point.date >= cutoffKey)
}

function findWeekAgoPoint(history: CardmarketPriceHistoryPoint[]): CardmarketPriceHistoryPoint | null {
  const target = new Date()
  target.setDate(target.getDate() - 7)

  let best: CardmarketPriceHistoryPoint | null = null
  let bestDiffDays = Infinity

  for (const point of history) {
    const diffDays = Math.abs(new Date(`${point.date}T00:00:00Z`).getTime() - target.getTime()) / 86_400_000
    if (diffDays > WEEK_AGO_WINDOW_DAYS) continue
    if (diffDays < bestDiffDays) {
      bestDiffDays = diffDays
      best = point
    }
  }

  return best
}

function formatWeeklyDelta(current: number | null, past: number | null): string | null {
  if (current === null || past === null || past === 0) return null
  const pct = ((current - past) / past) * 100
  const rounded = Math.round(pct * 10) / 10
  const emoji = rounded > 0 ? '🟢' : rounded < 0 ? '🔴' : '⚪'
  const sign = rounded > 0 ? '+' : ''
  return `${emoji} ${sign}${rounded.toFixed(1)}% vs. semana pasada`
}

async function runCardmarketPriceCheck(script: ScriptDefinition): Promise<RunResult> {
  if (script.config.type !== 'cardmarket-price-check') {
    return { status: 'error', message: 'Tipo de script no soportado.' }
  }

  const { products } = script.config
  if (products.length === 0) {
    return { status: 'error', message: 'No hay productos configurados.' }
  }

  const lines: string[] = [`📊 <b>${script.name}</b> — ${new Date().toLocaleDateString('es-ES')}`, '']
  const errors: string[] = []

  for (const product of products) {
    try {
      const entry = await getPriceGuideEntry(product.game, product.productId)
      if (!entry) {
        errors.push(`${product.name}: no hay datos de precio para este producto en el Price Guide de Cardmarket.`)
        continue
      }

      const weekAgo = findWeekAgoPoint(product.history ?? [])
      const delta = formatWeeklyDelta(entry.low, weekAgo?.low ?? null)

      lines.push(`<b>${product.name}</b>`)
      lines.push(`Más barato: ${formatEuro(entry.low)}${delta ? ` (${delta})` : ''}`)
      lines.push(`Trend: ${formatEuro(entry.trend)}`)
      if (entry.avg7 !== null) lines.push(`Media 7 días: ${formatEuro(entry.avg7)}`)
      lines.push('')

      recordHistory(product, entry.low, entry.trend)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido'
      errors.push(`${product.name}: ${message}`)
    }
  }

  if (lines.length <= 2) {
    return { status: 'error', message: errors.join(' | ') || 'No se pudo consultar ningún producto.' }
  }

  if (errors.length > 0) {
    lines.push('⚠️ Errores:', ...errors.map((error) => `- ${error}`))
  }

  try {
    await sendTelegramMessage(script.destination.botToken, script.destination.chatId, lines.join('\n'))
  } catch (err) {
    return { status: 'error', message: err instanceof Error ? err.message : 'Error enviando a Telegram' }
  }

  return {
    status: errors.length > 0 ? 'error' : 'ok',
    message: errors.length > 0 ? `Enviado con errores: ${errors.join(' | ')}` : `Enviado (${products.length} productos).`,
  }
}

export async function runScript(script: ScriptDefinition): Promise<RunResult> {
  switch (script.config.type) {
    case 'cardmarket-price-check':
      return runCardmarketPriceCheck(script)
    default:
      return { status: 'error', message: 'Tipo de script desconocido.' }
  }
}
