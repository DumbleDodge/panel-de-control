import { useEffect, useRef, useState } from 'react'
import { getTautulliSummary } from './tautulliApi'
import type { TautulliSummary } from '../types/tautulli'

const POLL_INTERVAL_MS = 60000

type State =
  | { status: 'loading' }
  | { status: 'unconfigured' }
  | { status: 'error'; message: string }
  | { status: 'ready'; summary: TautulliSummary }

export function useTautulliSummary(days: number) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    setState({ status: 'loading' })

    const poll = async () => {
      try {
        const summary = await getTautulliSummary(days)
        if (!cancelled) setState({ status: 'ready', summary })
      } catch (err) {
        if (cancelled) return
        const message = err instanceof Error ? err.message : 'Error desconocido'
        setState(message === 'not_configured' ? { status: 'unconfigured' } : { status: 'error', message })
      }
      if (!cancelled) {
        timerRef.current = window.setTimeout(poll, POLL_INTERVAL_MS)
      }
    }

    poll()

    return () => {
      cancelled = true
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [days])

  return state
}
