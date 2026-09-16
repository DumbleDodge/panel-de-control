import { useCallback, useEffect, useState } from 'react'
import type { CreateScriptInput, ScriptSummary, UpdateScriptInput } from '../types/scripts'
import * as api from './scriptsApi'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; scripts: ScriptSummary[] }

export function useScripts() {
  const [state, setState] = useState<State>({ status: 'loading' })

  const refresh = useCallback(async () => {
    try {
      const { scripts } = await api.getScripts()
      setState({ status: 'ready', scripts })
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : 'Error desconocido' })
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addScript = useCallback(
    async (input: CreateScriptInput) => {
      await api.createScript(input)
      await refresh()
    },
    [refresh],
  )

  const editScript = useCallback(
    async (id: string, input: UpdateScriptInput) => {
      await api.updateScript(id, input)
      await refresh()
    },
    [refresh],
  )

  const removeScript = useCallback(
    async (id: string) => {
      await api.removeScript(id)
      await refresh()
    },
    [refresh],
  )

  const runNow = useCallback(
    async (id: string) => {
      const result = await api.runScriptNow(id)
      await refresh()
      return result
    },
    [refresh],
  )

  return { state, addScript, editScript, removeScript, runNow }
}
