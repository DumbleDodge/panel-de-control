import type { Note, NoteCategory, NotesData, Task } from '../types/notes'
import { parseJson, parseVoid } from './api'

export function getNotesData(): Promise<NotesData> {
  return fetch('/api/notes').then((res) => parseJson<NotesData>(res))
}

export function addNote(title: string, body: string, category: NoteCategory): Promise<Note> {
  return fetch('/api/notes/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, body, category }),
  }).then((res) => parseJson<Note>(res))
}

export function updateNote(
  id: string,
  patch: { title?: string; body?: string; category?: NoteCategory; pinned?: boolean },
): Promise<Note> {
  return fetch(`/api/notes/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  }).then((res) => parseJson<Note>(res))
}

export function removeNote(id: string): Promise<void> {
  return fetch(`/api/notes/notes/${id}`, { method: 'DELETE' }).then(parseVoid)
}

export function addTask(text: string, category: NoteCategory, dueDate?: string): Promise<Task> {
  return fetch('/api/notes/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, category, dueDate }),
  }).then((res) => parseJson<Task>(res))
}

export function updateTask(
  id: string,
  patch: { text?: string; category?: NoteCategory; dueDate?: string | null; done?: boolean },
): Promise<Task> {
  return fetch(`/api/notes/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  }).then((res) => parseJson<Task>(res))
}

export function removeTask(id: string): Promise<void> {
  return fetch(`/api/notes/tasks/${id}`, { method: 'DELETE' }).then(parseVoid)
}
