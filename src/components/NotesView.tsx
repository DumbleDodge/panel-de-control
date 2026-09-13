import { AlertTriangle, Checklist, Note as NoteIcon, Plus } from '@appica/icons-react'
import { Alert, AlertDescription, AlertIcon, AlertTitle } from '@appica/ui-react/alert'
import { Button } from '@appica/ui-react/button'
import { Skeleton } from '@appica/ui-react/skeleton'
import { useMemo, useState } from 'react'
import { StatCard } from './budget/StatCard'
import { NoteCard } from './notes/NoteCard'
import { NoteFormDialog } from './notes/NoteFormDialog'
import { TasksSection } from './notes/TasksSection'
import { SectionHeading } from './SectionHeading'
import { useNotes } from '../lib/useNotes'
import type { Note, NoteCategory } from '../types/notes'

type CategoryFilter = 'all' | NoteCategory

const FILTER_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'Todo' },
  { value: 'personal', label: 'Personal' },
  { value: 'trabajo', label: 'Trabajo' },
]

export function NotesView() {
  const { state, addNote, updateNote, removeNote, addTask, updateTask, removeTask } = useNotes()
  const [filter, setFilter] = useState<CategoryFilter>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)

  const defaultCategory: NoteCategory = filter === 'trabajo' ? 'trabajo' : 'personal'

  const filteredNotes = useMemo(() => {
    if (state.status !== 'ready') return []
    const notes = filter === 'all' ? state.data.notes : state.data.notes.filter((note) => note.category === filter)
    return [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned))
  }, [state, filter])

  const filteredTasks = useMemo(() => {
    if (state.status !== 'ready') return []
    return filter === 'all' ? state.data.tasks : state.data.tasks.filter((task) => task.category === filter)
  }, [state, filter])

  const openAddForm = () => {
    setEditingNote(null)
    setFormOpen(true)
  }

  const openEditForm = (note: Note) => {
    setEditingNote(note)
    setFormOpen(true)
  }

  const handleSubmit = (title: string, body: string, category: NoteCategory) => {
    if (editingNote) updateNote(editingNote.id, { title, body, category })
    else addNote(title, body, category)
  }

  return (
    <div className="h-full w-full overflow-y-auto p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <div>
          <h1 className="text-foreground-strong text-xl font-semibold">Notas</h1>
          <p className="text-foreground-muted mt-1 text-sm">Notas, recordatorios y tareas, personales y de trabajo.</p>
        </div>

        {state.status === 'error' && (
          <Alert variant="error">
            <AlertIcon>
              <AlertTriangle />
            </AlertIcon>
            <AlertTitle>No se han podido cargar las notas</AlertTitle>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}

        {state.status === 'loading' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
          </div>
        )}

        {state.status === 'ready' && (
          <>
            {(() => {
              const pendingTasks = state.data.tasks.filter((task) => !task.done).length
              return (
                <div className="grid grid-cols-3 gap-4">
                  <StatCard label="Notas" value={String(state.data.notes.length)} tone="info" icon={NoteIcon} />
                  <StatCard label="Tareas pendientes" value={String(pendingTasks)} tone="warning" icon={Checklist} />
                  <StatCard label="Tareas hechas" value={String(state.data.tasks.length - pendingTasks)} tone="success" icon={Checklist} />
                </div>
              )
            })()}

            <div className="flex items-center gap-1">
              {FILTER_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  size="sm"
                  variant={filter === option.value ? 'secondary' : 'ghost'}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>

            <section className="flex flex-col gap-3">
              <SectionHeading title="Tareas" icon={Checklist} tone="warning" />
              <TasksSection
                tasks={filteredTasks}
                defaultCategory={defaultCategory}
                onAdd={addTask}
                onToggle={(task) => updateTask(task.id, { done: !task.done })}
                onRemove={removeTask}
              />
            </section>

            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <SectionHeading title="Notas" icon={NoteIcon} tone="info" />
                <Button size="sm" onClick={openAddForm}>
                  <Plus data-icon="start" />
                  Añadir nota
                </Button>
              </div>

              {filteredNotes.length === 0 ? (
                <p className="text-foreground-muted text-sm">No hay notas todavía.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onEdit={() => openEditForm(note)}
                      onTogglePin={() => updateNote(note.id, { pinned: !note.pinned })}
                      onRemove={() => removeNote(note.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <NoteFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initialValue={editingNote}
        defaultCategory={defaultCategory}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
