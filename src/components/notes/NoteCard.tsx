import { Briefcase, Pencil, Pin, Pinned, Trash, User } from '@appica/icons-react'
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
import { formatRelativeTimestamp } from '../../lib/format'
import type { Note } from '../../types/notes'

const CATEGORY_STYLES = {
  personal: { icon: User, label: 'Personal', badge: 'bg-info-soft text-info' },
  trabajo: { icon: Briefcase, label: 'Trabajo', badge: 'bg-warning-soft text-warning' },
} as const

export function NoteCard({
  note,
  onEdit,
  onTogglePin,
  onRemove,
}: {
  note: Note
  onEdit: () => void
  onTogglePin: () => void
  onRemove: () => void
}) {
  const categoryStyle = CATEGORY_STYLES[note.category]

  return (
    <div className="border-border bg-background flex flex-col gap-2.5 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-foreground-strong truncate text-sm font-semibold">{note.title}</p>
          <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${categoryStyle.badge}`}>
            <categoryStyle.icon className="size-3" />
            {categoryStyle.label}
          </span>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label={note.pinned ? 'Desfijar nota' : 'Fijar nota'} onClick={onTogglePin}>
          {note.pinned ? <Pinned className="text-warning" /> : <Pin />}
        </Button>
      </div>

      {note.body && <p className="text-foreground-muted line-clamp-6 text-sm whitespace-pre-wrap">{note.body}</p>}

      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <p className="text-foreground-subtle text-[11px]">{formatRelativeTimestamp(note.updatedAt)}</p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" aria-label="Editar nota" onClick={onEdit}>
            <Pencil />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Eliminar nota" />}>
              <Trash />
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar «{note.title}»?</AlertDialogTitle>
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
    </div>
  )
}
