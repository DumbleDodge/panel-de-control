import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = process.env.PANEL_DATA_DIR ?? path.join(process.cwd(), 'data')
const SCRIPTS_PATH = path.join(DATA_DIR, 'scripts.json')

export interface DailySchedule {
  type: 'daily'
  time: string
}

export type Schedule = DailySchedule

export interface TelegramDestination {
  type: 'telegram'
  botToken: string
  chatId: string
}

export type Destination = TelegramDestination

export interface CardmarketPriceHistoryPoint {
  date: string
  low: number | null
  trend: number | null
}

export interface CardmarketProduct {
  id: string
  name: string
  productId: string
  game: string
  history?: CardmarketPriceHistoryPoint[]
}

export interface CardmarketPriceCheckConfig {
  type: 'cardmarket-price-check'
  products: CardmarketProduct[]
}

export type ScriptConfig = CardmarketPriceCheckConfig

export type RunStatus = 'ok' | 'error'

export interface ScriptDefinition {
  id: string
  name: string
  enabled: boolean
  schedule: Schedule
  destination: Destination
  config: ScriptConfig
  lastRunAt?: string
  lastRunStatus?: RunStatus
  lastRunMessage?: string
  createdAt: string
}

export interface ScriptsData {
  scripts: ScriptDefinition[]
}

const EMPTY_DATA: ScriptsData = { scripts: [] }

export function loadScriptsData(): ScriptsData {
  try {
    const raw = fs.readFileSync(SCRIPTS_PATH, 'utf-8')
    const parsed = JSON.parse(raw) as Partial<ScriptsData>
    return { scripts: Array.isArray(parsed.scripts) ? parsed.scripts : [] }
  } catch {
    return EMPTY_DATA
  }
}

export function saveScriptsData(data: ScriptsData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const json = JSON.stringify(data, null, 2)
  const tmpPath = `${SCRIPTS_PATH}.tmp`
  fs.writeFileSync(tmpPath, json, 'utf-8')
  fs.renameSync(tmpPath, SCRIPTS_PATH)
}

export function redactScript(script: ScriptDefinition): unknown {
  return {
    id: script.id,
    name: script.name,
    enabled: script.enabled,
    schedule: script.schedule,
    destination: { type: script.destination.type, chatId: script.destination.chatId, hasBotToken: Boolean(script.destination.botToken) },
    config: {
      type: script.config.type,
      products: script.config.products.map(({ id, name, productId, game }) => ({ id, name, productId, game })),
    },
    lastRunAt: script.lastRunAt,
    lastRunStatus: script.lastRunStatus,
    lastRunMessage: script.lastRunMessage,
    createdAt: script.createdAt,
  }
}
