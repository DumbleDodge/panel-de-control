import { Briefcase, Plus, Trash, User } from '@appica/icons-react'
import { Button } from '@appica/ui-react/button'
import { Checkbox } from '@appica/ui-react/checkbox'
import { Input } from '@appica/ui-react/input'
import { useState } from 'react'
import type { NoteCategory, Task } from '../../types/notes'

const CATEGORY_STYLES = {
  personal: { icon: User, label: 'Personal', badge: 'bg-info-soft text-info' },
  trabajo: { icon: Briefcase, label: 'Trabajo', badge: 'bg-warning-soft text-warning' },
} as const

function formatDueDate(dueDate: string): { label: string; overdue: boolean } {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(`${dueDate}T00:00:00`)
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000)

  if (diffDays === 0) return { label: 'Hoy', overdue: false }
  if (diffDays === 1) return { label: 'Mañana', overdue: false }
  if (diffDays < 0) return { label: due.toLocaleDateString('es-ES'), overdue: true }
  return { label: due.toLocaleDateString('es-ES'), overdue: false }
}

function TaskRow({ task, onToggle, onRemove }: { task: Task; onToggle: () => void; onRemove: () => void }) {
  const categoryStyle = CATEGORY_STYLES[task.category]
  const due = task.dueDate ? formatDueDate(task.dueDate) : null

  return (
    <li className="group flex items-center gap-3 py-1.5">
      <Checkbox checked={task.done} onCheckedChange={onToggle} />
      <span className={`min-w-0 flex-1 truncate text-sm ${task.done ? 'text-foreground-subtle line-through' : 'text-foreground-strong'}`}>
        {task.text}
      </span>
      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${categoryStyle.badge}`}>
        <categoryStyle.icon className="size-3" />
        {categoryStyle.label}
      </span>
      {due && (
        <span className={`shrink-0 text-[11px] font-medium ${due.overdue && !task.done ? 'text-error' : 'text-foreground-muted'}`}>
          {due.label}
        </span>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Eliminar tarea"
        className="opacity-0 group-hover:opacity-100"
        onClick={onRemove}
      >
        <Trash />
      </Button>
    </li>
  )
}

export function TasksSection({
  tasks,
  defaultCategory,
  onAdd,
  onToggle,
  onRemove,
}: {
  tasks: Task[]
  defaultCategory: NoteCategory
  onAdd: (text: string, category: NoteCategory, dueDate?: string) => void
  onToggle: (task: Task) => void
  onRemove: (id: string) => void
}) {
  const [text, setText] = useState('')
  const [category, setCategory] = useState<NoteCategory>(defaultCategory)
  const [dueDate, setDueDate] = useState('')

  const handleAdd = () => {
    if (!text.trim()) return
    onAdd(text.trim(), category, dueDate || undefined)
    setText('')
    setDueDate('')
  }

  const pending = tasks.filter((task) => !task.done)
  const done = tasks.filter((task) => task.done)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="Nueva tarea..."
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && handleAdd()}
          className="min-w-[180px] flex-1"
        />
        <Input
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          className="w-40"
        />
        <div className="flex items-center gap-1">
          <Button size="sm" variant={category === 'personal' ? 'secondary' : 'outline'} onClick={() => setCategory('personal')}>
            Personal
          </Button>
          <Button size="sm" variant={category === 'trabajo' ? 'secondary' : 'outline'} onClick={() => setCategory('trabajo')}>
            Trabajo
          </Button>
        </div>
        <Button size="sm" onClick={handleAdd} disabled={!text.trim()}>
          <Plus data-icon="start" />
          Añadir
        </Button>
      </div>

      {tasks.length === 0 ? (
        <p className="text-foreground-muted text-sm">No hay tareas todavía.</p>
      ) : (
        <div className="flex flex-col gap-1">
          {pending.length > 0 && (
            <ul className="divide-border divide-y">
              {pending.map((task) => (
                <TaskRow key={task.id} task={task} onToggle={() => onToggle(task)} onRemove={() => onRemove(task.id)} />
              ))}
            </ul>
          )}
          {done.length > 0 && (
            <ul className="divide-border mt-2 divide-y">
              {done.map((task) => (
                <TaskRow key={task.id} task={task} onToggle={() => onToggle(task)} onRemove={() => onRemove(task.id)} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
