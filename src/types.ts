export interface ServiceGroup {
  id: string
  name: string
}

export interface Service {
  id: string
  name: string
  url: string
  icon: IconKey
  description?: string
  groupId: string | null
}

export const ICON_KEYS = [
  'LayoutDashboard',
  'Server',
  'Server2',
  'Database',
  'Cloud',
  'Terminal',
  'Network',
  'Router',
  'Wifi',
  'Cpu',
  'ShieldCheck',
  'Camera',
  'Video',
  'Music',
  'Image',
  'Folder',
  'Mail',
  'Calendar',
  'Bell',
  'Activity',
  'ChartLine',
  'Code',
  'Rocket',
  'Gauge',
  'Lock',
  'Download',
  'Globe',
] as const

export type IconKey = (typeof ICON_KEYS)[number]
