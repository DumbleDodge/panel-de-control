export type NoteCategory = 'personal' | 'trabajo'

export interface Note {
  id: string
  title: string
  body: string
  category: NoteCategory
  pinned: boolean
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  text: string
  done: boolean
  category: NoteCategory
  dueDate?: string
  createdAt: string
}

export interface NotesData {
  notes: Note[]
  tasks: Task[]
}
