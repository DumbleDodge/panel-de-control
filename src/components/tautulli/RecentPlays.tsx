import { DeviceTv, Video } from '@appica/icons-react'
import { ScrollArea } from '@appica/ui-react/scroll-area'
import { formatRelativeTime } from '../../lib/format'
import type { TautulliRecentPlay } from '../../types/tautulli'
import { Poster } from './Poster'

export function RecentPlays({ plays }: { plays: TautulliRecentPlay[] }) {
  return (
    <div className="border-border bg-background flex min-w-0 flex-1 flex-col gap-3 rounded-lg border p-4">
      <p className="text-foreground-muted text-xs font-semibold tracking-wide uppercase">Última actividad</p>

      {plays.length === 0 ? (
        <p className="text-foreground-muted text-sm">Todavía no hay reproducciones registradas.</p>
      ) : (
        <ScrollArea className="h-[68px]">
          <ul className="flex flex-col gap-2.5 pr-3">
            {plays.map((play, index) => {
              const FallbackIcon = play.mediaType === 'episode' ? DeviceTv : Video
              return (
                <li key={`${play.title}-${index}`} className="flex shrink-0 items-center gap-2.5">
                  <Poster
                    thumb={play.thumb}
                    title={play.title}
                    fallbackIcon={FallbackIcon}
                    className="h-10 w-7 shrink-0 rounded"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-foreground-strong truncate text-xs font-medium">
                      {play.subtitle ? `${play.subtitle} · ${play.title}` : play.title}
                    </p>
                    <p className="text-foreground-muted truncate text-[11px]">{play.user}</p>
                  </div>
                  <p className="text-foreground-muted shrink-0 text-[11px] whitespace-nowrap">
                    {formatRelativeTime(play.date)}
                  </p>
                </li>
              )
            })}
          </ul>
        </ScrollArea>
      )}
    </div>
  )
}
