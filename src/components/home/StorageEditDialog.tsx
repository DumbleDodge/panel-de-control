import { Button } from '@appica/ui-react/button'
import { Checkbox } from '@appica/ui-react/checkbox'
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
import type { ProxmoxStorage } from '../../types/proxmox'

interface StorageEditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  storages: ProxmoxStorage[]
  isVisible: (id: string) => boolean
  setVisible: (id: string, visible: boolean) => void
}

export function StorageEditDialog({ open, onOpenChange, storages, isVisible, setVisible }: StorageEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Discos a mostrar</DialogTitle>
          <DialogDescription>Elige qué almacenamiento quieres ver en la pestaña Home.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto">
            {storages.map((storage) => (
              <li key={storage.id}>
                <label className="hover:bg-background-muted flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm">
                  <Checkbox
                    checked={isVisible(storage.id)}
                    onCheckedChange={(checked) => setVisible(storage.id, checked === true)}
                  />
                  <span className="min-w-0 flex-1 truncate">{storage.name}</span>
                  <span className="text-foreground-muted text-xs">{storage.node}</span>
                </label>
              </li>
            ))}
          </ul>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button>Listo</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
