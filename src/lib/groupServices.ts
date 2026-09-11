import type { Service, ServiceGroup } from '../types'

export interface ServiceSection {
  id: string | null
  name: string | null
  services: Service[]
}

export function groupServices(services: Service[], groups: ServiceGroup[]): ServiceSection[] {
  const ungrouped = services.filter((service) => !service.groupId)
  const named = groups.map((group) => ({
    id: group.id,
    name: group.name,
    services: services.filter((service) => service.groupId === group.id),
  }))
  return [{ id: null, name: null, services: ungrouped }, ...named].filter((section) => section.services.length > 0)
}
