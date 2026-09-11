import { useEffect, useRef, useState } from 'react'
import { getProxmoxSummary } from './proxmoxApi'
import type { ProxmoxSummary } from '../types/proxmox'

const POLL_INTERVAL_MS = 5000

type State =
  | { status: 'loading' }
  | { status: 'unconfigured' }
  | { status: 'error'; message: string }
  | { status: 'ready'; summary: ProxmoxSummary }

export function useProxmoxSummary() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    let cancelled = false

    const poll = async () => {
      try {
        const summary = await getProxmoxSummary()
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
  }, [])

  return state
}
