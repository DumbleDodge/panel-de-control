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
import { Field, FieldLabel } from '@appica/ui-react/field'
import { Input } from '@appica/ui-react/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@appica/ui-react/select'
import { useEffect, useState } from 'react'
import { ICON_MAP } from '../lib/icons'
import { ICON_KEYS, type IconKey, type Service, type ServiceGroup } from '../types'

interface ServiceFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValue: Service | null
  groups: ServiceGroup[]
  onSubmit: (value: Omit<Service, 'id'>) => void
}

const NO_GROUP = '__none__'

const EMPTY_FORM = { name: '', url: '', icon: 'Server' as IconKey, description: '', groupId: NO_GROUP }

export function ServiceFormDialog({ open, onOpenChange, initialValue, groups, onSubmit }: ServiceFormDialogProps) {
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (open) {
      setForm(
        initialValue
          ? {
              name: initialValue.name,
              url: initialValue.url,
              icon: initialValue.icon,
              description: initialValue.description ?? '',
              groupId: initialValue.groupId ?? NO_GROUP,
            }
          : EMPTY_FORM,
      )
    }
  }, [open, initialValue])

  const isValid = form.name.trim().length > 0 && form.url.trim().length > 0

  const handleSubmit = () => {
    if (!isValid) return
    onSubmit({
      name: form.name.trim(),
      url: form.url.trim(),
      icon: form.icon,
      description: form.description.trim() || undefined,
      groupId: form.groupId === NO_GROUP ? null : form.groupId,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{initialValue ? 'Editar servicio' : 'Añadir servicio'}</DialogTitle>
          <DialogDescription>
            Indica cómo se llama el contenedor y en qué URL/puerto sirve su interfaz web.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <Field className="w-full">
            <FieldLabel>Nombre</FieldLabel>
            <Input
              placeholder="p. ej. Portainer"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            />
          </Field>

          <Field className="w-full">
            <FieldLabel>URL</FieldLabel>
            <Input
              type="url"
              placeholder="http://192.168.1.10:9000"
              value={form.url}
              onChange={(event) => setForm((prev) => ({ ...prev, url: event.target.value }))}
            />
          </Field>

          <Field className="w-full">
            <FieldLabel>Grupo</FieldLabel>
            <Select value={form.groupId} onValueChange={(value) => setForm((prev) => ({ ...prev, groupId: value as string }))}>
              <SelectTrigger>
                <SelectValue>
                  {(value: string) => (value === NO_GROUP ? 'Sin grupo' : groups.find((group) => group.id === value)?.name ?? 'Sin grupo')}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_GROUP}>Sin grupo</SelectItem>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <div>
            <p className="text-foreground mb-1 text-sm font-medium">Icono de repuesto</p>
            <p className="text-foreground-muted mb-2 text-xs">
              Se intentará mostrar el favicon de la web automáticamente. Si no se puede obtener, se usará este icono.
            </p>
            <div className="grid grid-cols-9 gap-1.5">
              {ICON_KEYS.map((key) => {
                const Icon = ICON_MAP[key]
                const selected = form.icon === key
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={key}
                    aria-pressed={selected}
                    onClick={() => setForm((prev) => ({ ...prev, icon: key }))}
                    className={`flex size-8 items-center justify-center rounded-md border transition-colors ${
                      selected
                        ? 'border-primary bg-primary-soft text-primary'
                        : 'border-border text-foreground-muted hover:bg-background-muted'
                    }`}
                  >
                    <Icon className="size-4" />
                  </button>
                )
              })}
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline">Cancelar</Button>} />
          <Button onClick={handleSubmit} disabled={!isValid}>
            {initialValue ? 'Guardar cambios' : 'Añadir servicio'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
