import { DeviceTv, Video } from '@appica/icons-react'
import { Fragment } from 'react'
import type { TautulliPlaysByType, TautulliWatchTime } from '../../types/tautulli'

function formatHours(seconds: number): string {
  const hours = seconds / 3600
  return `${hours.toFixed(hours >= 100 ? 0 : 1)} h`
}

export function WatchTimeCompare({
  watchTime,
  playsByType,
}: {
  watchTime: TautulliWatchTime
  playsByType: TautulliPlaysByType
}) {
  const total = watchTime.movies + watchTime.shows
  const moviePercent = total > 0 ? (watchTime.movies / total) * 100 : 0
  const showPercent = total > 0 ? 100 - moviePercent : 0

  const conicGradient =
    total > 0
      ? `conic-gradient(var(--color-info) 0% ${moviePercent}%, var(--color-success) ${moviePercent}% 100%)`
      : 'conic-gradient(var(--color-background-muted) 0% 100%)'

  const segments = [
    {
      label: 'Películas',
      seconds: watchTime.movies,
      plays: playsByType.movies,
      playsLabel: 'reproducciones',
      percent: moviePercent,
      icon: Video,
      dot: 'bg-info',
      text: 'text-info',
    },
    {
      label: 'Series',
      seconds: watchTime.shows,
      plays: playsByType.episodes,
      playsLabel: 'capítulos',
      percent: showPercent,
      icon: DeviceTv,
      dot: 'bg-success',
      text: 'text-success',
    },
  ]

  return (
    <div className="border-border bg-background flex w-fit items-center gap-5 self-start rounded-lg border p-4">
      <div className="relative size-24 shrink-0 rounded-full" style={{ background: conicGradient }}>
        <div className="bg-background absolute inset-[20%] flex items-center justify-center rounded-full">
          <span className="text-foreground-strong text-sm font-bold">{formatHours(total)}</span>
        </div>
      </div>

      <div className="grid grid-cols-[auto_auto_auto_auto_auto] items-center gap-x-2 gap-y-2.5">
        {segments.map((segment) => (
          <Fragment key={segment.label}>
            <span className={`size-2 shrink-0 rounded-full ${segment.dot}`} />
            <p className="text-foreground-strong text-sm font-medium">{segment.label}</p>
            <p className={`text-right text-sm font-bold ${segment.text}`}>{formatHours(segment.seconds)}</p>
            <p className="text-foreground-muted text-xs whitespace-nowrap">
              · {segment.plays} {segment.playsLabel}
            </p>
            <p className="text-foreground-muted text-center text-xs">{segment.percent.toFixed(0)}%</p>
          </Fragment>
        ))}
      </div>
    </div>
  )
}
