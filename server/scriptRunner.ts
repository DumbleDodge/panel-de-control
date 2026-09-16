import { getPriceGuideEntry } from './cardmarketCatalog.ts'
import type { RunStatus, ScriptDefinition } from './scriptsStore.ts'
import { sendTelegramMessage } from './telegramClient.ts'

export interface RunResult {
  status: RunStatus
  message: string
}

function formatEuro(value: number | null): string {
  if (value === null) return 'sin datos'
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value)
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
      lines.push(`<b>${product.name}</b>`)
      lines.push(`Más barato: ${formatEuro(entry.low)}`)
      lines.push(`Trend: ${formatEuro(entry.trend)}`)
      if (entry.avg7 !== null) lines.push(`Media 7 días: ${formatEuro(entry.avg7)}`)
      lines.push('')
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
