import type { ComponentType } from 'react'
import { useEffect, useState } from 'react'
import { tautulliImageUrl } from '../../lib/tautulliApi'

export function Poster({
  thumb,
  title,
  className,
  fallbackIcon: FallbackIcon,
  initial,
}: {
  thumb?: string
  title: string
  className?: string
  fallbackIcon: ComponentType<{ className?: string }>
  initial?: string
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [thumb])

  if (!thumb || failed) {
    if (initial) {
      return (
        <div className={`bg-primary-soft text-primary flex items-center justify-center font-bold ${className}`}>
          <span className="text-3xl">{initial.charAt(0).toUpperCase()}</span>
        </div>
      )
    }
    return (
      <div className={`bg-background-muted text-foreground-subtle flex items-center justify-center ${className}`}>
        <FallbackIcon className="size-6" />
      </div>
    )
  }

  return (
    <img
      src={tautulliImageUrl(thumb)}
      alt={title}
      className={`object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  )
}
