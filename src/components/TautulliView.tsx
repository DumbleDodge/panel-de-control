import { AlertTriangle, DeviceTv, ListDetails, PlayerPlayFilled, Settings, Users, Video } from '@appica/icons-react'
import { Alert, AlertDescription, AlertIcon, AlertTitle } from '@appica/ui-react/alert'
import { Button } from '@appica/ui-react/button'
import { Skeleton } from '@appica/ui-react/skeleton'
import { useState } from 'react'
import { SectionHeading } from './SectionHeading'
import { StatCard } from './budget/StatCard'
import { RecentPlays } from './tautulli/RecentPlays'
import { TopList } from './tautulli/TopList'
import { WatchTimeCompare } from './tautulli/WatchTimeCompare'
import { useTautulliSummary } from '../lib/useTautulliSummary'

const RANGE_OPTIONS: { value: number; label: string }[] = [
  { value: 7, label: '7 días' },
  { value: 30, label: '30 días' },
  { value: 90, label: '90 días' },
  { value: 0, label: 'Todo' },
]

export function TautulliView({ onOpenSettings }: { onOpenSettings: () => void }) {
  const [days, setDays] = useState(30)
  const state = useTautulliSummary(days)

  return (
    <div className="h-full w-full overflow-y-auto p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <div>
          <h1 className="text-foreground-strong text-xl font-semibold">Plex</h1>
          <p className="text-foreground-muted mt-1 text-sm">Estadísticas de visualización vía Tautulli.</p>
        </div>

        {state.status === 'unconfigured' && (
          <div className="border-border text-foreground-muted flex flex-col items-center gap-4 rounded-lg border border-dashed p-10 text-center text-sm">
            <DeviceTv className="text-foreground-subtle size-10" />
            <div>
              <p className="text-foreground-strong font-medium">Tautulli no está conectado</p>
              <p>Configura la URL y la API key desde Ajustes.</p>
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
            <AlertTitle>No se ha podido conectar con Tautulli</AlertTitle>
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
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label="Películas" value={String(state.summary.libraries.movies)} tone="info" icon={Video} />
              <StatCard label="Series" value={String(state.summary.libraries.shows)} tone="success" icon={DeviceTv} />
              <StatCard
                label="Capítulos"
                value={String(state.summary.libraries.episodes)}
                tone="warning"
                icon={ListDetails}
              />
              <StatCard
                label="Reproducciones"
                value={String(state.summary.totalPlays)}
                tone="accent"
                icon={PlayerPlayFilled}
              />
            </div>

            <div className="flex items-center gap-1">
              {RANGE_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  size="sm"
                  variant={days === option.value ? 'secondary' : 'ghost'}
                  onClick={() => setDays(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>

            <div className="flex flex-col items-start gap-4 lg:flex-row">
              <WatchTimeCompare watchTime={state.summary.watchTime} playsByType={state.summary.playsByType} />
              <RecentPlays plays={state.summary.recentPlays} />
            </div>

            <section className="flex flex-col gap-3">
              <SectionHeading title="Películas más vistas" icon={Video} tone="info" />
              <TopList
                rows={state.summary.topMovies}
                emptyLabel="No hay reproducciones de películas en este periodo."
                fallbackIcon={Video}
              />
            </section>

            <section className="flex flex-col gap-3">
              <SectionHeading title="Series más vistas" icon={DeviceTv} tone="success" />
              <TopList
                rows={state.summary.topShows}
                emptyLabel="No hay reproducciones de series en este periodo."
                fallbackIcon={DeviceTv}
              />
            </section>

            <section className="flex flex-col gap-3">
              <SectionHeading title="Usuarios más activos" icon={Users} tone="warning" />
              <TopList
                rows={state.summary.topUsers.map((user) => ({ title: user.name, plays: user.plays, duration: user.duration }))}
                emptyLabel="No hay actividad de usuarios en este periodo."
                fallbackIcon={Users}
                useInitials
              />
            </section>
          </>
        )}
      </div>
    </div>
  )
}
