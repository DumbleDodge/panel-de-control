import { BrandTelegram, CircleCheck, CircleX, ClockPlay, Pencil, PlayerPlayFilled, Tag, Trash } from '@appica/icons-react'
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
import { Switch } from '@appica/ui-react/switch'
import { useState } from 'react'
import { formatRelativeTimestamp } from '../../lib/format'
import type { ScriptSummary } from '../../types/scripts'

export function ScriptCard({
  script,
  onToggleEnabled,
  onEdit,
  onRemove,
  onRunNow,
}: {
  script: ScriptSummary
  onToggleEnabled: (enabled: boolean) => void
  onEdit: () => void
  onRemove: () => void
  onRunNow: () => Promise<{ ok: boolean; message: string }>
}) {
  const [running, setRunning] = useState(false)
  const [lastResult, setLastResult] = useState<{ ok: boolean; message: string } | null>(null)

  const handleRunNow = async () => {
    setRunning(true)
    setLastResult(null)
    try {
      const result = await onRunNow()
      setLastResult(result)
    } catch (err) {
      setLastResult({ ok: false, message: err instanceof Error ? err.message : 'Error desconocido' })
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="border-border bg-background flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-foreground-strong truncate text-sm font-semibold">{script.name}</p>
          <div className="text-foreground-muted mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="flex items-center gap-1">
              <ClockPlay className="size-3.5" />
              Diario a las {script.schedule.time}
            </span>
            <span className="flex items-center gap-1">
              <BrandTelegram className="size-3.5" />
              Telegram
            </span>
            <span className="flex items-center gap-1">
              <Tag className="size-3.5" />
              {script.config.products.length} producto{script.config.products.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
        <Switch checked={script.enabled} onCheckedChange={onToggleEnabled} aria-label={script.enabled ? 'Desactivar' : 'Activar'} />
      </div>

      {script.lastRunAt && (
        <div className="flex items-center gap-1.5 text-xs">
          {script.lastRunStatus === 'ok' ? (
            <CircleCheck className="text-success size-3.5" />
          ) : (
            <CircleX className="text-error size-3.5" />
          )}
          <span className="text-foreground-muted">
            Última ejecución {formatRelativeTimestamp(script.lastRunAt)}
            {script.lastRunMessage ? ` — ${script.lastRunMessage}` : ''}
          </span>
        </div>
      )}

      {lastResult && (
        <div className={`flex items-center gap-1.5 text-xs ${lastResult.ok ? 'text-success' : 'text-error'}`}>
          {lastResult.ok ? <CircleCheck className="size-3.5" /> : <CircleX className="size-3.5" />}
          {lastResult.message}
        </div>
      )}

      <div className="mt-auto flex items-center gap-1 pt-1">
        <Button variant="outline" size="sm" onClick={handleRunNow} disabled={running}>
          <PlayerPlayFilled data-icon="start" />
          {running ? 'Ejecutando…' : 'Probar ahora'}
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Editar script" onClick={onEdit}>
          <Pencil />
        </Button>
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Eliminar script" />}>
            <Trash />
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar «{script.name}»?</AlertDialogTitle>
              <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogClose render={<Button variant="soft">Cancelar</Button>} />
              <AlertDialogClose render={<Button variant="destructive" onClick={onRemove}>Eliminar</Button>} />
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
