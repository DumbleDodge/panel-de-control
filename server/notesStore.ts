import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = process.env.PANEL_DATA_DIR ?? path.join(process.cwd(), 'data')
const NOTES_PATH = path.join(DATA_DIR, 'notes.json')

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

const EMPTY_DATA: NotesData = { notes: [], tasks: [] }

export function loadNotesData(): NotesData {
  try {
    const raw = fs.readFileSync(NOTES_PATH, 'utf-8')
    const parsed = JSON.parse(raw) as Partial<NotesData>
    return {
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    }
  } catch {
    return EMPTY_DATA
  }
}

export function saveNotesData(data: NotesData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const json = JSON.stringify(data, null, 2)
  const tmpPath = `${NOTES_PATH}.tmp`
  fs.writeFileSync(tmpPath, json, 'utf-8')
  fs.renameSync(tmpPath, NOTES_PATH)
}

export function isValidCategory(value: unknown): value is NoteCategory {
  return value === 'personal' || value === 'trabajo'
}
