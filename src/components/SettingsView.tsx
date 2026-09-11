import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash } from '@appica/icons-react'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@appica/ui-react/alert-dialog'
import { Button } from '@appica/ui-react/button'
import { useMemo, useState } from 'react'
import { groupServices } from '../lib/groupServices'
import type { Service, ServiceGroup } from '../types'
import { DataBackup } from './DataBackup'
import { GroupsManager } from './GroupsManager'
import { ProxmoxSettings } from './ProxmoxSettings'
import { TautulliSettings } from './TautulliSettings'
import { ServiceFormDialog } from './ServiceFormDialog'
import { ServiceIcon } from './ServiceIcon'

interface SettingsViewProps {
  services: Service[]
  groups: ServiceGroup[]
  onAdd: (service: Omit<Service, 'id'>) => void
  onUpdate: (id: string, service: Omit<Service, 'id'>) => void
  onRemove: (id: string) => void
  onMoveService: (id: string, direction: 'up' | 'down') => void
  onAddGroup: (name: string) => void
  onRenameGroup: (id: string, name: string) => void
  onRemoveGroup: (id: string) => void
  onMoveGroup: (id: string, direction: 'up' | 'down') => void
}

export function SettingsView({
  services,
  groups,
  onAdd,
  onUpdate,
  onRemove,
  onMoveService,
  onAddGroup,
  onRenameGroup,
  onRemoveGroup,
  onMoveGroup,
}: SettingsViewProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)

  const sections = useMemo(() => groupServices(services, groups), [services, groups])

  const openAddForm = () => {
    setEditingService(null)
    setFormOpen(true)
  }

  const openEditForm = (service: Service) => {
    setEditingService(service)
    setFormOpen(true)
  }

  const handleSubmit = (value: Omit<Service, 'id'>) => {
    if (editingService) {
      onUpdate(editingService.id, value)
    } else {
      onAdd(value)
    }
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col gap-8 overflow-y-auto p-8">
      <div>
        <h1 className="text-foreground-strong text-xl font-semibold">Ajustes</h1>
      </div>

      <DataBackup />

      <ProxmoxSettings />

      <TautulliSettings />

      <GroupsManager groups={groups} onAdd={onAddGroup} onRename={onRenameGroup} onRemove={onRemoveGroup} onMove={onMoveGroup} />

      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-foreground-strong text-sm font-semibold">Servicios</h2>
            <p className="text-foreground-muted mt-1 text-sm">
              Configura los servicios/contenedores que aparecen en la barra lateral. Se guardan en este navegador.
            </p>
          </div>
          <Button onClick={openAddForm}>
            <Plus data-icon="start" />
            Añadir servicio
          </Button>
        </div>

        {services.length === 0 ? (
          <div className="border-border text-foreground-muted rounded-lg border border-dashed p-10 text-center text-sm">
            No hay servicios todavía. Añade el primero con el botón de arriba.
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {sections.map((section) => (
              <div key={section.id ?? 'ungrouped'} className="flex flex-col gap-2">
                {section.name && (
                  <p className="text-foreground-muted text-xs font-semibold tracking-wide uppercase">{section.name}</p>
                )}
                <ul className="border-border divide-border overflow-hidden rounded-lg border divide-y">
                  {section.services.map((service, index) => {
                    return (
                      <li key={service.id} className="flex items-center gap-3 p-3">
                        <span className="bg-background-muted text-foreground-muted flex size-9 shrink-0 items-center justify-center rounded-md">
                          <ServiceIcon service={service} className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-foreground-strong truncate text-sm font-medium">{service.name}</p>
                          <p className="text-foreground-muted truncate text-xs">{service.url}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-md"
                          aria-label={`Subir ${service.name}`}
                          disabled={index === 0}
                          onClick={() => onMoveService(service.id, 'up')}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-md"
                          aria-label={`Bajar ${service.name}`}
                          disabled={index === section.services.length - 1}
                          onClick={() => onMoveService(service.id, 'down')}
                        >
                          <ArrowDown />
                        </Button>
                        <a
                          href={service.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Abrir ${service.name} en pestaña nueva`}
                          className="text-foreground-muted hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-md"
                        >
                          <ExternalLink className="size-4" />
                        </a>
                        <Button
                          variant="ghost"
                          size="icon-md"
                          aria-label={`Editar ${service.name}`}
                          onClick={() => openEditForm(service)}
                        >
                          <Pencil />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger
                            render={
                              <Button variant="ghost" size="icon-md" aria-label={`Eliminar ${service.name}`}>
                                <Trash />
                              </Button>
                            }
                          />
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar «{service.name}»?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Se quitará de la barra lateral. Podrás volver a añadirlo cuando quieras.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogClose render={<Button variant="soft">Cancelar</Button>} />
                              <AlertDialogClose
                                render={
                                  <Button variant="destructive" onClick={() => onRemove(service.id)}>
                                    Eliminar
                                  </Button>
                                }
                              />
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      <ServiceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initialValue={editingService}
        groups={groups}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
