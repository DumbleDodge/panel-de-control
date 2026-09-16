export type ScriptRunStatus = 'ok' | 'error'

export interface CardmarketProductSummary {
  id: string
  name: string
  productId: string
}

export interface ScriptSummary {
  id: string
  name: string
  enabled: boolean
  schedule: { type: 'daily'; time: string }
  destination: { type: 'telegram'; chatId: string; hasBotToken: boolean }
  config: {
    type: 'cardmarket-price-check'
    products: CardmarketProductSummary[]
    hasCredentials: boolean
  }
  lastRunAt?: string
  lastRunStatus?: ScriptRunStatus
  lastRunMessage?: string
  createdAt: string
}

export interface CardmarketProductInput {
  name: string
  productId: string
}

export interface CardmarketSearchResult {
  id: string
  name: string
  game: string
  code?: string
  expansion?: string
}

export interface CardmarketCredentialsInput {
  apiKey: string
}

export interface CreateScriptInput {
  name: string
  schedule: { type: 'daily'; time: string }
  destination: { type: 'telegram'; botToken: string; chatId: string }
  config: {
    type: 'cardmarket-price-check'
    credentials: CardmarketCredentialsInput
    products: CardmarketProductInput[]
  }
}

export interface UpdateScriptInput {
  name?: string
  enabled?: boolean
  schedule?: { type: 'daily'; time: string }
  destination?: { botToken?: string; chatId?: string }
  config?: {
    credentials?: Partial<CardmarketCredentialsInput>
    products?: CardmarketProductInput[]
  }
}
