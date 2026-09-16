import type { CardmarketSearchResult, CreateScriptInput, ScriptSummary, UpdateScriptInput } from '../types/scripts'
import { parseJson, parseVoid } from './api'

export function getScripts(): Promise<{ scripts: ScriptSummary[] }> {
  return fetch('/api/scripts').then((res) => parseJson<{ scripts: ScriptSummary[] }>(res))
}

export function createScript(input: CreateScriptInput): Promise<ScriptSummary> {
  return fetch('/api/scripts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((res) => parseJson<ScriptSummary>(res))
}

export function updateScript(id: string, input: UpdateScriptInput): Promise<ScriptSummary> {
  return fetch(`/api/scripts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((res) => parseJson<ScriptSummary>(res))
}

export function removeScript(id: string): Promise<void> {
  return fetch(`/api/scripts/${id}`, { method: 'DELETE' }).then(parseVoid)
}

export function runScriptNow(id: string): Promise<{ ok: boolean; message: string }> {
  return fetch(`/api/scripts/${id}/run`, { method: 'POST' }).then((res) => parseJson<{ ok: boolean; message: string }>(res))
}

export function searchCardmarketProducts(input: {
  query: string
  game?: string
  apiKey?: string
  scriptId?: string
}): Promise<{ results: CardmarketSearchResult[] }> {
  return fetch('/api/cardmarket/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((res) => parseJson<{ results: CardmarketSearchResult[] }>(res))
}
