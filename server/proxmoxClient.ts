import https from 'node:https'
import type { ProxmoxConfig } from './config.ts'

export class ProxmoxError extends Error {}

export function proxmoxRequest<T = unknown>(config: ProxmoxConfig, apiPath: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        host: config.host,
        port: config.port,
        path: `/api2/json${apiPath}`,
        method: 'GET',
        rejectUnauthorized: config.verifySsl,
        timeout: 8000,
        headers: {
          Authorization: `PVEAPIToken=${config.tokenId}=${config.tokenSecret}`,
        },
      },
      (res) => {
        const chunks: Buffer[] = []
        res.on('data', (chunk: Buffer) => chunks.push(chunk))
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf-8')
          if (res.statusCode && res.statusCode >= 400) {
            reject(new ProxmoxError(`Proxmox respondió ${res.statusCode} en ${apiPath}: ${body.slice(0, 300)}`))
            return
          }
          try {
            const parsed = JSON.parse(body) as { data: T }
            resolve(parsed.data)
          } catch {
            reject(new ProxmoxError(`Respuesta no válida de Proxmox en ${apiPath}`))
          }
        })
      },
    )
    req.on('timeout', () => req.destroy(new ProxmoxError('Tiempo de espera agotado conectando con Proxmox')))
    req.on('error', (err) => reject(new ProxmoxError(err.message)))
    req.end()
  })
}
