import { useCallback, useEffect, useState } from 'react'
import type { NoteCategory, NotesData } from '../types/notes'
import * as api from './notesApi'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: NotesData }

export function useNotes() {
  const [state, setState] = useState<State>({ status: 'loading' })

  const refresh = useCallback(async () => {
    try {
      const data = await api.getNotesData()
      setState({ status: 'ready', data })
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : 'Error desconocido' })
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addNote = useCallback(
    async (title: string, body: string, category: NoteCategory) => {
      await api.addNote(title, body, category)
      await refresh()
    },
    [refresh],
  )

  const updateNote = useCallback(
    async (id: string, patch: { title?: string; body?: string; category?: NoteCategory; pinned?: boolean }) => {
      await api.updateNote(id, patch)
      await refresh()
    },
    [refresh],
  )

  const removeNote = useCallback(
    async (id: string) => {
      await api.removeNote(id)
      await refresh()
    },
    [refresh],
  )

  const addTask = useCallback(
    async (text: string, category: NoteCategory, dueDate?: string) => {
      await api.addTask(text, category, dueDate)
      await refresh()
    },
    [refresh],
  )

  const updateTask = useCallback(
    async (id: string, patch: { text?: string; category?: NoteCategory; dueDate?: string | null; done?: boolean }) => {
      await api.updateTask(id, patch)
      await refresh()
    },
    [refresh],
  )

  const removeTask = useCallback(
    async (id: string) => {
      await api.removeTask(id)
      await refresh()
    },
    [refresh],
  )

  return { state, addNote, updateNote, removeNote, addTask, updateTask, removeTask }
}
