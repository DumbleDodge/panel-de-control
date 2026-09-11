import type { ProxmoxConnectionInput, ProxmoxConnectionStatus, ProxmoxSummary } from '../types/proxmox'
import { parseJson } from './api'

export function getProxmoxConfig(): Promise<ProxmoxConnectionStatus> {
  return fetch('/api/proxmox/config').then((res) => parseJson<ProxmoxConnectionStatus>(res))
}

export function saveProxmoxConfig(input: ProxmoxConnectionInput): Promise<ProxmoxConnectionStatus> {
  return fetch('/api/proxmox/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((res) => parseJson<ProxmoxConnectionStatus>(res))
}

export function testProxmoxConnection(
  input: ProxmoxConnectionInput,
): Promise<{ ok: boolean; error?: string }> {
  return fetch('/api/proxmox/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((res) => parseJson<{ ok: boolean; error?: string }>(res))
}

export function getProxmoxSummary(): Promise<ProxmoxSummary> {
  return fetch('/api/proxmox/summary').then((res) => parseJson<ProxmoxSummary>(res))
}
