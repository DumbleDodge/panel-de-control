import { AlertTriangle, Plus, Terminal } from '@appica/icons-react'
import { Alert, AlertDescription, AlertIcon, AlertTitle } from '@appica/ui-react/alert'
import { Button } from '@appica/ui-react/button'
import { Skeleton } from '@appica/ui-react/skeleton'
import { useState } from 'react'
import { CardmarketScriptFormDialog } from './scripts/CardmarketScriptFormDialog'
import { ScriptCard } from './scripts/ScriptCard'
import { useScripts } from '../lib/useScripts'
import type { ScriptSummary } from '../types/scripts'

export function ScriptsView() {
  const { state, addScript, editScript, removeScript, runNow } = useScripts()
  const [formOpen, setFormOpen] = useState(false)
  const [editingScript, setEditingScript] = useState<ScriptSummary | null>(null)

  const openAddForm = () => {
    setEditingScript(null)
    setFormOpen(true)
  }

  const openEditForm = (script: ScriptSummary) => {
    setEditingScript(script)
    setFormOpen(true)
  }

  return (
    <div className="h-full w-full overflow-y-auto p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-foreground-strong text-xl font-semibold">Scripts</h1>
            <p className="text-foreground-muted mt-1 text-sm">
              Tareas automáticas que consultan datos y avisan por Telegram u otros destinos.
            </p>
          </div>
          <Button onClick={openAddForm}>
            <Plus data-icon="start" />
            Nuevo script
          </Button>
        </div>

        {state.status === 'error' && (
          <Alert variant="error">
            <AlertIcon>
              <AlertTriangle />
            </AlertIcon>
            <AlertTitle>No se han podido cargar los scripts</AlertTitle>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}

        {state.status === 'loading' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-32 rounded-lg" />
            <Skeleton className="h-32 rounded-lg" />
          </div>
        )}

        {state.status === 'ready' &&
          (state.scripts.length === 0 ? (
            <div className="border-border text-foreground-muted flex flex-col items-center gap-4 rounded-lg border border-dashed p-10 text-center text-sm">
              <Terminal className="text-foreground-subtle size-10" />
              <div>
                <p className="text-foreground-strong font-medium">Todavía no hay scripts</p>
                <p>Crea el primero para vigilar precios de Cardmarket y avisarte por Telegram.</p>
              </div>
              <Button onClick={openAddForm}>
                <Plus data-icon="start" />
                Nuevo script
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {state.scripts.map((script) => (
                <ScriptCard
                  key={script.id}
                  script={script}
                  onToggleEnabled={(enabled) => editScript(script.id, { enabled })}
                  onEdit={() => openEditForm(script)}
                  onRemove={() => removeScript(script.id)}
                  onRunNow={() => runNow(script.id)}
                />
              ))}
            </div>
          ))}
      </div>

      <CardmarketScriptFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initialValue={editingScript}
        onCreate={addScript}
        onUpdate={editScript}
      />
    </div>
  )
}
