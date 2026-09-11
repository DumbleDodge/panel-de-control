import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = process.env.PANEL_DATA_DIR ?? path.join(process.cwd(), 'data')
const CONFIG_PATH = path.join(DATA_DIR, 'proxmox-config.json')
const TAUTULLI_CONFIG_PATH = path.join(DATA_DIR, 'tautulli-config.json')

export interface ProxmoxConfig {
  host: string
  port: number
  tokenId: string
  tokenSecret: string
  verifySsl: boolean
}

export function loadProxmoxConfig(): ProxmoxConfig | null {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8')
    return JSON.parse(raw) as ProxmoxConfig
  } catch {
    return null
  }
}

export function saveProxmoxConfig(config: ProxmoxConfig): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8')
}

export interface TautulliConfig {
  url: string
  apiKey: string
}

export function loadTautulliConfig(): TautulliConfig | null {
  try {
    const raw = fs.readFileSync(TAUTULLI_CONFIG_PATH, 'utf-8')
    return JSON.parse(raw) as TautulliConfig
  } catch {
    return null
  }
}

export function saveTautulliConfig(config: TautulliConfig): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(TAUTULLI_CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8')
}
