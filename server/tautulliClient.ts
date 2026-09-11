import http from 'node:http'
import https from 'node:https'
import type { TautulliConfig } from './config.ts'

export class TautulliError extends Error {}

interface TautulliResponseEnvelope<T> {
  response: {
    result: 'success' | 'error'
    message?: string | null
    data: T
  }
}

export function tautulliRequest<T = unknown>(
  config: TautulliConfig,
  cmd: string,
  params: Record<string, string | number> = {},
): Promise<T> {
  return new Promise((resolve, reject) => {
    let url: URL
    try {
      url = new URL('/api/v2', config.url)
    } catch {
      reject(new TautulliError(`URL de Tautulli no válida: ${config.url}`))
      return
    }

    url.searchParams.set('apikey', config.apiKey)
    url.searchParams.set('cmd', cmd)
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value))

    const client = url.protocol === 'https:' ? https : http
    const req = client.request(
      url,
      { method: 'GET', timeout: 8000 },
      (res) => {
        const chunks: Buffer[] = []
        res.on('data', (chunk: Buffer) => chunks.push(chunk))
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf-8')
          if (res.statusCode && res.statusCode >= 400) {
            reject(new TautulliError(`Tautulli respondió ${res.statusCode} en ${cmd}: ${body.slice(0, 300)}`))
            return
          }
          try {
            const parsed = JSON.parse(body) as TautulliResponseEnvelope<T>
            if (parsed.response.result !== 'success') {
              reject(new TautulliError(parsed.response.message || `Error desconocido en ${cmd}`))
              return
            }
            resolve(parsed.response.data)
          } catch {
            reject(new TautulliError(`Respuesta no válida de Tautulli en ${cmd}`))
          }
        })
      },
    )
    req.on('timeout', () => req.destroy(new TautulliError('Tiempo de espera agotado conectando con Tautulli')))
    req.on('error', (err) => reject(new TautulliError(err.message)))
    req.end()
  })
}
