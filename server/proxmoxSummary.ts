import type { ProxmoxConfig } from './config.ts'
import { proxmoxRequest } from './proxmoxClient.ts'

interface RawClusterResource {
  type: 'node' | 'qemu' | 'lxc' | 'storage' | 'sdn' | 'pool'
  id: string
  node?: string
  vmid?: number
  name?: string
  storage?: string
  status?: string
  cpu?: number
  maxcpu?: number
  mem?: number
  maxmem?: number
  disk?: number
  maxdisk?: number
  uptime?: number
  template?: number
}

export interface NodeSummary {
  id: string
  name: string
  status: string
  cpuPercent: number | null
  memUsed: number
  memTotal: number
  diskUsed: number
  diskTotal: number
  uptime: number
}

export interface GuestSummary {
  id: string
  vmid: number
  name: string
  type: 'qemu' | 'lxc'
  node: string
  status: string
  cpuPercent: number | null
  memUsed: number
  memTotal: number
  uptime: number
}

export interface StorageSummary {
  id: string
  name: string
  node: string
  status: string
  used: number
  total: number
}

export interface ProxmoxSummary {
  nodes: NodeSummary[]
  guests: GuestSummary[]
  storages: StorageSummary[]
}

export async function fetchProxmoxSummary(config: ProxmoxConfig): Promise<ProxmoxSummary> {
  const resources = await proxmoxRequest<RawClusterResource[]>(config, '/cluster/resources')

  const nodes: NodeSummary[] = []
  const guests: GuestSummary[] = []
  const storages: StorageSummary[] = []

  for (const item of resources) {
    if (item.type === 'node') {
      nodes.push({
        id: item.id,
        name: item.node ?? item.id,
        status: item.status ?? 'unknown',
        cpuPercent: typeof item.cpu === 'number' ? Math.round(item.cpu * 100) : null,
        memUsed: item.mem ?? 0,
        memTotal: item.maxmem ?? 0,
        diskUsed: item.disk ?? 0,
        diskTotal: item.maxdisk ?? 0,
        uptime: item.uptime ?? 0,
      })
    } else if (item.type === 'qemu' || item.type === 'lxc') {
      if (item.template) continue
      guests.push({
        id: item.id,
        vmid: item.vmid ?? 0,
        name: item.name ?? `#${item.vmid}`,
        type: item.type,
        node: item.node ?? '',
        status: item.status ?? 'unknown',
        cpuPercent: typeof item.cpu === 'number' ? Math.round(item.cpu * 100) : null,
        memUsed: item.mem ?? 0,
        memTotal: item.maxmem ?? 0,
        uptime: item.uptime ?? 0,
      })
    } else if (item.type === 'storage') {
      storages.push({
        id: item.id,
        name: item.storage ?? item.id,
        node: item.node ?? '',
        status: item.status ?? 'unknown',
        used: item.disk ?? 0,
        total: item.maxdisk ?? 0,
      })
    }
  }

  nodes.sort((a, b) => a.name.localeCompare(b.name))
  guests.sort((a, b) => a.name.localeCompare(b.name))
  storages.sort((a, b) => a.name.localeCompare(b.name))

  return { nodes, guests, storages }
}
