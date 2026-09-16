export class TelegramError extends Error {}

const REQUEST_TIMEOUT_MS = 10_000

export async function sendTelegramMessage(botToken: string, chatId: string, text: string): Promise<void> {
  let res: Response
  try {
    res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (err) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      throw new TelegramError(`Telegram no respondió en ${REQUEST_TIMEOUT_MS / 1000}s`)
    }
    throw new TelegramError(`No se pudo contactar con Telegram: ${err instanceof Error ? err.message : 'Error desconocido'}`)
  }

  if (!res.ok) {
    const body = await res.text()
    throw new TelegramError(`Telegram respondió ${res.status}: ${body.slice(0, 300)}`)
  }
}
