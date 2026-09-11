import { ExternalLink, LayoutDashboard, Refresh } from '@appica/icons-react'
import { Button, buttonVariants } from '@appica/ui-react/button'
import { useRef } from 'react'
import type { Service } from '../types'

interface WorkspaceProps {
  services: Service[]
  activeId: string
  onOpenSettings: () => void
}

export function Workspace({ services, activeId, onOpenSettings }: WorkspaceProps) {
  const frameRefs = useRef<Record<string, HTMLIFrameElement | null>>({})

  if (services.length === 0) {
    return (
      <div className="text-foreground-muted flex h-full flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <LayoutDashboard className="text-foreground-subtle size-10" />
        <div>
          <p className="text-foreground-strong font-medium">Aún no tienes servicios configurados</p>
          <p className="text-sm">Añade tu primer contenedor desde Ajustes para verlo aquí.</p>
        </div>
        <Button onClick={onOpenSettings}>Ir a Ajustes</Button>
      </div>
    )
  }

  const activeService = services.find((service) => service.id === activeId) ?? services[0]

  const reload = () => {
    const frame = frameRefs.current[activeService.id]
    if (frame) frame.src = frame.src
  }

  return (
    <div className="flex h-full flex-1 flex-col">
      <div className="border-border flex h-14 shrink-0 items-center justify-between border-b px-4">
        <div className="min-w-0">
          <p className="text-foreground-strong truncate text-sm font-medium">{activeService.name}</p>
          <p className="text-foreground-muted truncate text-xs">{activeService.url}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="ghost" size="icon-md" aria-label="Recargar" onClick={reload}>
            <Refresh />
          </Button>
          <a
            href={activeService.url}
            target="_blank"
            rel="noreferrer"
            aria-label="Abrir en pestaña nueva"
            className={buttonVariants({ variant: 'ghost', size: 'icon-md' })}
          >
            <ExternalLink />
          </a>
        </div>
      </div>

      <div className="relative flex-1">
        {services.map((service) => (
          <iframe
            key={service.id}
            ref={(el) => {
              frameRefs.current[service.id] = el
            }}
            src={service.url}
            title={service.name}
            className="absolute inset-0 h-full w-full border-0"
            style={{ display: service.id === activeService.id ? 'block' : 'none' }}
          />
        ))}
      </div>
    </div>
  )
}
