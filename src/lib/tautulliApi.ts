import type { TautulliConnectionInput, TautulliConnectionStatus, TautulliSummary } from '../types/tautulli'
import { parseJson } from './api'

export function getTautulliConfig(): Promise<TautulliConnectionStatus> {
  return fetch('/api/tautulli/config').then((res) => parseJson<TautulliConnectionStatus>(res))
}

export function saveTautulliConfig(input: TautulliConnectionInput): Promise<TautulliConnectionStatus> {
  return fetch('/api/tautulli/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((res) => parseJson<TautulliConnectionStatus>(res))
}

export function testTautulliConnection(input: TautulliConnectionInput): Promise<{ ok: boolean; error?: string }> {
  return fetch('/api/tautulli/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((res) => parseJson<{ ok: boolean; error?: string }>(res))
}

export function getTautulliSummary(days: number): Promise<TautulliSummary> {
  return fetch(`/api/tautulli/summary?days=${days}`).then((res) => parseJson<TautulliSummary>(res))
}

export function tautulliImageUrl(thumb: string): string {
  return `/api/tautulli/image?path=${encodeURIComponent(thumb)}`
}
