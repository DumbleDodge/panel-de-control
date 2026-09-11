export interface ProxmoxNode {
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

export interface ProxmoxGuest {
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

export interface ProxmoxStorage {
  id: string
  name: string
  node: string
  status: string
  used: number
  total: number
}

export interface ProxmoxSummary {
  nodes: ProxmoxNode[]
  guests: ProxmoxGuest[]
  storages: ProxmoxStorage[]
}

export interface ProxmoxConnectionStatus {
  configured: boolean
  host?: string
  port?: number
  tokenId?: string
  verifySsl?: boolean
}

export interface ProxmoxConnectionInput {
  host: string
  port: number
  tokenId: string
  tokenSecret: string
  verifySsl: boolean
}
