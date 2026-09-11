import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'panel-de-control:hidden-storages'

function loadHidden(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as string[]
    return new Set(Array.isArray(parsed) ? parsed : [])
  } catch {
    return new Set()
  }
}

export function useStorageVisibility() {
  const [hidden, setHidden] = useState<Set<string>>(() => loadHidden())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...hidden]))
  }, [hidden])

  const isVisible = useCallback((id: string) => !hidden.has(id), [hidden])

  const setVisible = useCallback((id: string, visible: boolean) => {
    setHidden((prev) => {
      const next = new Set(prev)
      if (visible) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  return { isVisible, setVisible }
}
