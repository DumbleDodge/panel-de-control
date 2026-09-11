import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'panel-de-control:guests-prefs'

export type GuestsStatusFilter = 'all' | 'running' | 'stopped'
export type GuestsSortKey = 'cpu' | 'mem' | 'uptime'
export interface GuestsPrefs {
  statusFilter: GuestsStatusFilter
  sortKey: GuestsSortKey | null
  sortDir: 'asc' | 'desc'
}

const DEFAULT_PREFS: GuestsPrefs = {
  statusFilter: 'running',
  sortKey: 'cpu',
  sortDir: 'desc',
}

function loadPrefs(): GuestsPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PREFS
    const parsed = JSON.parse(raw) as Partial<GuestsPrefs>
    return { ...DEFAULT_PREFS, ...parsed }
  } catch {
    return DEFAULT_PREFS
  }
}

export function useGuestsPrefs() {
  const [prefs, setPrefsState] = useState<GuestsPrefs>(() => loadPrefs())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  }, [prefs])

  const setPrefs = useCallback((next: GuestsPrefs) => {
    setPrefsState(next)
  }, [])

  return { prefs, setPrefs }
}
