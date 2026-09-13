import { Button } from '@appica/ui-react/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@appica/ui-react/dialog'
import { Field, FieldLabel } from '@appica/ui-react/field'
import { Input } from '@appica/ui-react/input'
import { Textarea } from '@appica/ui-react/textarea'
import { useEffect, useState } from 'react'
import type { Note, NoteCategory } from '../../types/notes'

interface NoteFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValue: Note | null
  defaultCategory: NoteCategory
  onSubmit: (title: string, body: string, category: NoteCategory) => void
}

export function NoteFormDialog({ open, onOpenChange, initialValue, defaultCategory, onSubmit }: NoteFormDialogProps) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState<NoteCategory>(defaultCategory)

  useEffect(() => {
    if (open) {
      setTitle(initialValue?.title ?? '')
      setBody(initialValue?.body ?? '')
      setCategory(initialValue?.category ?? defaultCategory)
    }
  }, [open, initialValue, defaultCategory])

  const isValid = title.trim().length > 0

  const handleSubmit = () => {
    if (!isValid) return
    onSubmit(title.trim(), body.trim(), category)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{initialValue ? 'Editar nota' : 'Añadir nota'}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <div>
            <p className="text-foreground mb-2 text-sm font-medium">Categoría</p>
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant={category === 'personal' ? 'secondary' : 'outline'}
                onClick={() => setCategory('personal')}
              >
                Personal
              </Button>
              <Button
                size="sm"
                variant={category === 'trabajo' ? 'secondary' : 'outline'}
                onClick={() => setCategory('trabajo')}
              >
                Trabajo
              </Button>
            </div>
          </div>

          <Field className="w-full">
            <FieldLabel>Título</FieldLabel>
            <Input placeholder="p. ej. Ideas para el viaje" value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>

          <Field className="w-full">
            <FieldLabel>Nota (opcional)</FieldLabel>
            <Textarea rows={5} placeholder="Escribe aquí..." value={body} onChange={(event) => setBody(event.target.value)} />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline">Cancelar</Button>} />
          <Button onClick={handleSubmit} disabled={!isValid}>
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
