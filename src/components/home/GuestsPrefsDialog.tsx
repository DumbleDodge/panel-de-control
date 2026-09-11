import { Button } from '@appica/ui-react/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@appica/ui-react/dialog'
import { useEffect, useState } from 'react'
import type { GuestsPrefs, GuestsSortKey, GuestsStatusFilter } from '../../lib/useGuestsPrefs'

interface GuestsPrefsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  prefs: GuestsPrefs
  onSave: (prefs: GuestsPrefs) => void
}

const STATUS_OPTIONS: { value: GuestsStatusFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'running', label: 'En marcha' },
  { value: 'stopped', label: 'Detenidos' },
]

const SORT_OPTIONS: { value: GuestsSortKey | null; label: string }[] = [
  { value: null, label: 'Ninguno' },
  { value: 'cpu', label: 'CPU' },
  { value: 'mem', label: 'RAM' },
  { value: 'uptime', label: 'Uptime' },
]

export function GuestsPrefsDialog({ open, onOpenChange, prefs, onSave }: GuestsPrefsDialogProps) {
  const [draft, setDraft] = useState(prefs)

  useEffect(() => {
    if (open) setDraft(prefs)
  }, [open, prefs])

  const handleSave = () => {
    onSave(draft)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Filtro y orden por defecto</DialogTitle>
          <DialogDescription>
            Así se verá la tabla de VMs y contenedores cada vez que entres en Home.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <div>
            <p className="text-foreground mb-2 text-sm font-medium">Estado</p>
            <div className="flex items-center gap-1">
              {STATUS_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  size="sm"
                  variant={draft.statusFilter === option.value ? 'secondary' : 'outline'}
                  onClick={() => setDraft((prev) => ({ ...prev, statusFilter: option.value }))}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-foreground mb-2 text-sm font-medium">Ordenar por</p>
            <div className="flex flex-wrap items-center gap-1">
              {SORT_OPTIONS.map((option) => (
                <Button
                  key={option.label}
                  size="sm"
                  variant={draft.sortKey === option.value ? 'secondary' : 'outline'}
                  onClick={() => setDraft((prev) => ({ ...prev, sortKey: option.value }))}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          {draft.sortKey && (
            <div>
              <p className="text-foreground mb-2 text-sm font-medium">Dirección</p>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant={draft.sortDir === 'desc' ? 'secondary' : 'outline'}
                  onClick={() => setDraft((prev) => ({ ...prev, sortDir: 'desc' }))}
                >
                  Mayor a menor
                </Button>
                <Button
                  size="sm"
                  variant={draft.sortDir === 'asc' ? 'secondary' : 'outline'}
                  onClick={() => setDraft((prev) => ({ ...prev, sortDir: 'asc' }))}
                >
                  Menor a mayor
                </Button>
              </div>
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline">Cancelar</Button>} />
          <Button onClick={handleSave}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
