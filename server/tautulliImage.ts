import http from 'node:http'
import https from 'node:https'
import type { TautulliConfig } from './config.ts'

export interface TautulliImage {
  contentType: string
  body: Buffer
}

export function fetchTautulliImage(config: TautulliConfig, imgPath: string): Promise<TautulliImage | null> {
  return new Promise((resolve) => {
    let url: URL
    try {
      url = new URL('/pms_image_proxy', config.url)
    } catch {
      resolve(null)
      return
    }

    url.searchParams.set('img', imgPath)
    url.searchParams.set('apikey', config.apiKey)
    url.searchParams.set('width', '300')
    url.searchParams.set('height', '450')
    url.searchParams.set('fallback', 'poster')

    const client = url.protocol === 'https:' ? https : http
    const req = client.request(url, { method: 'GET', timeout: 8000 }, (res) => {
      if (res.statusCode && res.statusCode >= 400) {
        resolve(null)
        return
      }
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => chunks.push(chunk))
      res.on('end', () => {
        resolve({ contentType: res.headers['content-type'] ?? 'image/jpeg', body: Buffer.concat(chunks) })
      })
    })
    req.on('timeout', () => req.destroy())
    req.on('error', () => resolve(null))
    req.end()
  })
}
