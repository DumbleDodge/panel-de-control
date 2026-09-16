import { Menu } from '@appica/icons-react'
import { Button } from '@appica/ui-react/button'
import { useEffect, useState } from 'react'
import { BudgetView } from './components/BudgetView'
import { HomeView } from './components/HomeView'
import { NotesView } from './components/NotesView'
import { ScriptsView } from './components/ScriptsView'
import { Sidebar } from './components/Sidebar'
import { SettingsView } from './components/SettingsView'
import { TautulliView } from './components/TautulliView'
import { Workspace } from './components/Workspace'
import { useServices } from './lib/useServices'

type View =
  | { kind: 'home' }
  | { kind: 'budget' }
  | { kind: 'tautulli' }
  | { kind: 'notes' }
  | { kind: 'scripts' }
  | { kind: 'service'; id: string }
  | { kind: 'settings' }

function App() {
  const {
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
  } = useServices()
  const [view, setView] = useState<View>({ kind: 'home' })
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    if (view.kind === 'service' && !services.some((service) => service.id === view.id)) {
      setView(services.length > 0 ? { kind: 'service', id: services[0].id } : { kind: 'home' })
    }
  }, [services, view])

  return (
    <div className="bg-background flex h-screen w-screen overflow-hidden">
      <Sidebar
        services={services}
        groups={groups}
        activeId={view.kind === 'service' ? view.id : ''}
        onSelect={(id) => setView({ kind: 'service', id })}
        isHomeActive={view.kind === 'home'}
        onSelectHome={() => setView({ kind: 'home' })}
        isBudgetActive={view.kind === 'budget'}
        onSelectBudget={() => setView({ kind: 'budget' })}
        isTautulliActive={view.kind === 'tautulli'}
        onSelectTautulli={() => setView({ kind: 'tautulli' })}
        isNotesActive={view.kind === 'notes'}
        onSelectNotes={() => setView({ kind: 'notes' })}
        isScriptsActive={view.kind === 'scripts'}
        onSelectScripts={() => setView({ kind: 'scripts' })}
        isSettingsActive={view.kind === 'settings'}
        onSelectSettings={() => setView({ kind: 'settings' })}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="border-border bg-background-subtle flex h-14 shrink-0 items-center gap-2 border-b px-4 md:hidden">
          <Button variant="ghost" size="icon-sm" aria-label="Abrir menú" onClick={() => setMobileNavOpen(true)}>
            <Menu />
          </Button>
          <span className="text-foreground-strong text-sm font-semibold tracking-wide">Panel de control</span>
        </div>

        <div className="min-h-0 flex-1">
          {view.kind === 'home' && <HomeView onOpenSettings={() => setView({ kind: 'settings' })} />}

          {view.kind === 'budget' && <BudgetView />}

          {view.kind === 'tautulli' && <TautulliView onOpenSettings={() => setView({ kind: 'settings' })} />}

          {view.kind === 'notes' && <NotesView />}

          {view.kind === 'scripts' && <ScriptsView />}

          {view.kind === 'settings' && (
            <SettingsView
              services={services}
              groups={groups}
              onAdd={addService}
              onUpdate={updateService}
              onRemove={removeService}
              onMoveService={moveService}
              onAddGroup={addGroup}
              onRenameGroup={renameGroup}
              onRemoveGroup={removeGroup}
              onMoveGroup={moveGroup}
            />
          )}

          {view.kind === 'service' && (
            <Workspace services={services} activeId={view.id} onOpenSettings={() => setView({ kind: 'settings' })} />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
