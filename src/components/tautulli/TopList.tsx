import { PlayerPlayFilled } from '@appica/icons-react'
import type { ComponentType } from 'react'
import { formatDuration } from '../../lib/format'
import { Podium } from './Podium'
import { Poster } from './Poster'

interface TopListRow {
  title: string
  plays: number
  duration: number
  thumb?: string
}

export function TopList({
  rows,
  emptyLabel,
  fallbackIcon,
  useInitials,
}: {
  rows: TopListRow[]
  emptyLabel: string
  fallbackIcon: ComponentType<{ className?: string }>
  useInitials?: boolean
}) {
  if (rows.length === 0) {
    return <p className="text-foreground-muted text-sm">{emptyLabel}</p>
  }

  const podiumRows = rows.slice(0, 3)
  const restRows = rows.slice(3)

  return (
    <div className="flex flex-col gap-6">
      <Podium items={podiumRows} fallbackIcon={fallbackIcon} useInitials={useInitials} />

      {restRows.length > 0 && (
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5">
          {restRows.map((row, index) => (
            <div key={`${row.title}-${index}`} className="flex flex-col items-center gap-2">
              <div className="border-border relative aspect-[2/3] w-full overflow-hidden rounded-lg border">
                <Poster
                  thumb={row.thumb}
                  title={row.title}
                  fallbackIcon={fallbackIcon}
                  initial={useInitials ? row.title : undefined}
                  className="h-full w-full"
                />
                <span className="bg-background-strong text-foreground-muted absolute top-1.5 left-1.5 flex size-6 items-center justify-center rounded-full text-xs font-bold">
                  {index + 4}
                </span>
              </div>
              <div className="flex w-full flex-col items-center gap-1 text-center">
                <p className="text-foreground-strong w-full truncate text-xs font-medium">{row.title}</p>
                <p className="text-primary bg-primary-soft flex items-center gap-1.5 rounded-full px-2 py-0.5 text-sm font-bold">
                  <PlayerPlayFilled className="size-3.5" />
                  {row.plays}
                  <span className="bg-primary/30 h-3 w-px" />
                  <span className="text-xs font-semibold">{formatDuration(row.duration)}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
