import { ArrowDown, ArrowUp, Plus, Trash } from '@appica/icons-react'
import { Button } from '@appica/ui-react/button'
import { Input } from '@appica/ui-react/input'
import { useState } from 'react'
import type { ServiceGroup } from '../types'

interface GroupsManagerProps {
  groups: ServiceGroup[]
  onAdd: (name: string) => void
  onRename: (id: string, name: string) => void
  onRemove: (id: string) => void
  onMove: (id: string, direction: 'up' | 'down') => void
}

export function GroupsManager({ groups, onAdd, onRename, onRemove, onMove }: GroupsManagerProps) {
  const [newGroupName, setNewGroupName] = useState('')

  const handleAdd = () => {
    const name = newGroupName.trim()
    if (!name) return
    onAdd(name)
    setNewGroupName('')
  }

  return (
    <div className="border-border flex flex-col gap-4 rounded-lg border p-4">
      <div>
        <h2 className="text-foreground-strong text-sm font-semibold">Grupos</h2>
        <p className="text-foreground-muted mt-1 text-sm">
          Organiza los servicios de la barra lateral en conjuntos separados.
        </p>
      </div>

      {groups.length > 0 && (
        <ul className="flex flex-col gap-2">
          {groups.map((group, index) => (
            <li key={group.id} className="flex items-center gap-2">
              <Input
                value={group.name}
                onChange={(event) => onRename(group.id, event.target.value)}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Subir grupo"
                disabled={index === 0}
                onClick={() => onMove(group.id, 'up')}
              >
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Bajar grupo"
                disabled={index === groups.length - 1}
                onClick={() => onMove(group.id, 'down')}
              >
                <ArrowDown />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label={`Eliminar grupo ${group.name}`} onClick={() => onRemove(group.id)}>
                <Trash />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center gap-2">
        <Input
          placeholder="Nombre del nuevo grupo"
          value={newGroupName}
          onChange={(event) => setNewGroupName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') handleAdd()
          }}
          className="flex-1"
        />
        <Button variant="outline" onClick={handleAdd} disabled={!newGroupName.trim()}>
          <Plus data-icon="start" />
          Añadir grupo
        </Button>
      </div>
    </div>
  )
}
