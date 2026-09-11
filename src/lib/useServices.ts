import { useCallback, useEffect, useState } from 'react'
import type { Service, ServiceGroup } from '../types'

const SERVICES_KEY = 'panel-de-control:services'
const GROUPS_KEY = 'panel-de-control:groups'

const DEFAULT_SERVICES: Service[] = [
  {
    id: 'ejemplo-1',
    name: 'Servicio de ejemplo',
    url: 'http://localhost:8080',
    icon: 'Server',
    description: 'Sustituye esta entrada por uno de tus contenedores desde Ajustes.',
    groupId: null,
  },
]

function loadServices(): Service[] {
  try {
    const raw = localStorage.getItem(SERVICES_KEY)
    if (!raw) return DEFAULT_SERVICES
    const parsed = JSON.parse(raw) as Service[]
    if (!Array.isArray(parsed)) return DEFAULT_SERVICES
    return parsed.map((service) => ({ ...service, groupId: service.groupId ?? null }))
  } catch {
    return DEFAULT_SERVICES
  }
}

function loadGroups(): ServiceGroup[] {
  try {
    const raw = localStorage.getItem(GROUPS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as ServiceGroup[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function swapAdjacent<T>(list: T[], index: number, otherIndex: number): T[] {
  if (otherIndex < 0 || otherIndex >= list.length) return list
  const next = [...list]
  ;[next[index], next[otherIndex]] = [next[otherIndex], next[index]]
  return next
}

export function useServices() {
  const [services, setServices] = useState<Service[]>(() => loadServices())
  const [groups, setGroups] = useState<ServiceGroup[]>(() => loadGroups())

  useEffect(() => {
    localStorage.setItem(SERVICES_KEY, JSON.stringify(services))
  }, [services])

  useEffect(() => {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups))
  }, [groups])

  const addService = useCallback((service: Omit<Service, 'id'>) => {
    const id = crypto.randomUUID()
    setServices((prev) => [...prev, { ...service, id }])
    return id
  }, [])

  const updateService = useCallback((id: string, patch: Omit<Service, 'id'>) => {
    setServices((prev) => prev.map((service) => (service.id === id ? { ...patch, id } : service)))
  }, [])

  const removeService = useCallback((id: string) => {
    setServices((prev) => prev.filter((service) => service.id !== id))
  }, [])

  const moveService = useCallback((id: string, direction: 'up' | 'down') => {
    setServices((prev) => {
      const target = prev.find((service) => service.id === id)
      if (!target) return prev
      const sameGroupIndices = prev
        .map((service, index) => ({ service, index }))
        .filter(({ service }) => service.groupId === target.groupId)
        .map(({ index }) => index)
      const currentIndex = prev.findIndex((service) => service.id === id)
      const posInGroup = sameGroupIndices.indexOf(currentIndex)
      const swapPos = direction === 'up' ? posInGroup - 1 : posInGroup + 1
      if (swapPos < 0 || swapPos >= sameGroupIndices.length) return prev
      return swapAdjacent(prev, currentIndex, sameGroupIndices[swapPos])
    })
  }, [])

  const addGroup = useCallback((name: string) => {
    const id = crypto.randomUUID()
    setGroups((prev) => [...prev, { id, name }])
    return id
  }, [])

  const renameGroup = useCallback((id: string, name: string) => {
    setGroups((prev) => prev.map((group) => (group.id === id ? { ...group, name } : group)))
  }, [])

  const removeGroup = useCallback((id: string) => {
    setGroups((prev) => prev.filter((group) => group.id !== id))
    setServices((prev) => prev.map((service) => (service.groupId === id ? { ...service, groupId: null } : service)))
  }, [])

  const moveGroup = useCallback((id: string, direction: 'up' | 'down') => {
    setGroups((prev) => {
      const index = prev.findIndex((group) => group.id === id)
      if (index === -1) return prev
      return swapAdjacent(prev, index, direction === 'up' ? index - 1 : index + 1)
    })
  }, [])

  return {
    services,
    groups,
    addService,
    updateService,
    removeService,
    moveService,
    addGroup,
    renameGroup,
    removeGroup,
    moveGroup,
  }
}
