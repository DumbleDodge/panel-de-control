import { Database, Pencil } from '@appica/icons-react'
import { Button } from '@appica/ui-react/button'
import { useState } from 'react'
import { formatBytes, percent } from '../../lib/format'
import { useStorageVisibility } from '../../lib/useStorageVisibility'
import type { ProxmoxStorage } from '../../types/proxmox'
import { SectionHeading } from '../SectionHeading'
import { MetricCell } from './MetricCell'
import { StorageEditDialog } from './StorageEditDialog'

export function StorageList({ storages }: { storages: ProxmoxStorage[] }) {
  const { isVisible, setVisible } = useStorageVisibility()
  const [editOpen, setEditOpen] = useState(false)
  const visibleStorages = storages.filter((storage) => isVisible(storage.id))

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <SectionHeading title="Almacenamiento" icon={Database} tone="warning" />
        {storages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil data-icon="start" />
            Editar
          </Button>
        )}
      </div>

      {storages.length === 0 ? (
        <p className="text-foreground-muted text-sm">No hay almacenamiento reportado.</p>
      ) : visibleStorages.length === 0 ? (
        <p className="text-foreground-muted text-sm">
          No hay discos visibles.{' '}
          <button type="button" className="underline" onClick={() => setEditOpen(true)}>
            Elige cuáles mostrar
          </button>
          .
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {visibleStorages.map((storage) => (
            <div key={storage.id} className="border-border bg-background flex flex-col gap-1.5 rounded-md border px-3 py-2">
              <div>
                <p className="text-foreground-strong text-xs font-medium break-words">{storage.name}</p>
                <p className="text-foreground-muted text-[11px]">{storage.node}</p>
              </div>
              <MetricCell
                percentValue={percent(storage.used, storage.total)}
                detail={`${formatBytes(storage.used)} / ${formatBytes(storage.total)}`}
                low={80}
                high={95}
                barClassName="flex-1"
              />
            </div>
          ))}
        </div>
      )}

      <StorageEditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        storages={storages}
        isVisible={isVisible}
        setVisible={setVisible}
      />
    </section>
  )
}
