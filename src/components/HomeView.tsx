import { AlertTriangle, Box, Gauge, Server, Settings } from '@appica/icons-react'
import { Alert, AlertDescription, AlertIcon, AlertTitle } from '@appica/ui-react/alert'
import { Button } from '@appica/ui-react/button'
import { Skeleton } from '@appica/ui-react/skeleton'
import { GuestsTable } from './home/GuestsTable'
import { NodesTable } from './home/NodesTable'
import { StorageList } from './home/StorageList'
import { SectionHeading } from './SectionHeading'
import { StatCard } from './budget/StatCard'
import { useProxmoxSummary } from '../lib/useProxmoxSummary'
import { formatBytes } from '../lib/format'

export function HomeView({ onOpenSettings }: { onOpenSettings: () => void }) {
  const state = useProxmoxSummary()

  return (
    <div className="h-full w-full overflow-y-auto p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <div>
          <h1 className="text-foreground-strong text-xl font-semibold">Home</h1>
          <p className="text-foreground-muted mt-1 text-sm">Telemetría en vivo de tu clúster Proxmox.</p>
        </div>

        {state.status === 'unconfigured' && (
          <div className="border-border text-foreground-muted flex flex-col items-center gap-4 rounded-lg border border-dashed p-10 text-center text-sm">
            <Gauge className="text-foreground-subtle size-10" />
            <div>
              <p className="text-foreground-strong font-medium">Proxmox no está conectado</p>
              <p>Configura la URL y el API token de tu clúster desde Ajustes.</p>
            </div>
            <Button onClick={onOpenSettings}>
              <Settings data-icon="start" />
              Ir a Ajustes
            </Button>
          </div>
        )}

        {state.status === 'error' && (
          <Alert variant="error">
            <AlertIcon>
              <AlertTriangle />
            </AlertIcon>
            <AlertTitle>No se ha podido conectar con Proxmox</AlertTitle>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}

        {state.status === 'loading' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-40 rounded-lg" />
            <Skeleton className="h-40 rounded-lg" />
          </div>
        )}

        {state.status === 'ready' && (
          <>
            {(() => {
              const nodesOnline = state.summary.nodes.filter((node) => node.status === 'online').length
              const guestsRunning = state.summary.guests.filter((guest) => guest.status === 'running').length
              const storageUsed = state.summary.storages.reduce((sum, storage) => sum + storage.used, 0)
              const storageTotal = state.summary.storages.reduce((sum, storage) => sum + storage.total, 0)

              return (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <StatCard
                    label="Nodos online"
                    value={`${nodesOnline} / ${state.summary.nodes.length}`}
                    tone="info"
                    icon={Server}
                  />
                  <StatCard
                    label="VMs y CTs en marcha"
                    value={`${guestsRunning} / ${state.summary.guests.length}`}
                    tone="success"
                    icon={Box}
                  />
                  <StatCard
                    label="Almacenamiento usado"
                    value={`${formatBytes(storageUsed)} / ${formatBytes(storageTotal)}`}
                    tone="warning"
                  />
                </div>
              )
            })()}

            <section className="flex flex-col gap-3">
              <SectionHeading title="Nodos" icon={Server} tone="info" />
              <NodesTable nodes={state.summary.nodes} guests={state.summary.guests} />
            </section>

            <StorageList storages={state.summary.storages} />

            <GuestsTable guests={state.summary.guests} />
          </>
        )}
      </div>
    </div>
  )
}
