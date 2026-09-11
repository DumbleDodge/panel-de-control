import { PlayerPlayFilled } from '@appica/icons-react'
import type { ComponentType } from 'react'
import { formatDuration } from '../../lib/format'
import { Poster } from './Poster'

interface PodiumItem {
  title: string
  plays: number
  duration: number
  thumb?: string
}

const PLACE_STYLES = [
  { order: 'order-2', width: 'w-36 sm:w-44', badge: 'bg-warning text-warning-foreground', ring: 'ring-warning/40' },
  { order: 'order-1', width: 'w-28 sm:w-36', badge: 'bg-background-strong text-foreground-strong', ring: 'ring-border' },
  { order: 'order-3', width: 'w-28 sm:w-36', badge: 'bg-background-strong text-foreground-strong', ring: 'ring-border' },
]

export function Podium({
  items,
  fallbackIcon,
  useInitials,
}: {
  items: PodiumItem[]
  fallbackIcon: ComponentType<{ className?: string }>
  useInitials?: boolean
}) {
  if (items.length === 0) return null

  return (
    <div className="flex flex-wrap items-end justify-center gap-4 sm:gap-6">
      {items.map((item, index) => {
        const style = PLACE_STYLES[index]
        return (
          <div key={`${item.title}-${index}`} className={`flex flex-col items-center gap-2 ${style.width} ${style.order}`}>
            <div className={`relative aspect-[2/3] w-full overflow-hidden rounded-lg ring-2 ${style.ring}`}>
              <Poster
                thumb={item.thumb}
                title={item.title}
                fallbackIcon={fallbackIcon}
                initial={useInitials ? item.title : undefined}
                className="h-full w-full"
              />
              <span
                className={`absolute top-1.5 left-1.5 flex size-7 items-center justify-center rounded-full text-sm font-bold ${style.badge}`}
              >
                {index + 1}
              </span>
            </div>
            <div className="flex w-full flex-col items-center gap-1 text-center">
              <p className="text-foreground-strong w-full truncate text-xs font-medium">{item.title}</p>
              <p className="text-primary bg-primary-soft flex items-center gap-1.5 rounded-full px-2 py-0.5 text-sm font-bold">
                <PlayerPlayFilled className="size-3.5" />
                {item.plays}
                <span className="bg-primary/30 h-3 w-px" />
                <span className="text-xs font-semibold">{formatDuration(item.duration)}</span>
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
