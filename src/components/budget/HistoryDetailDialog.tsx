import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from '@appica/ui-react/dialog'
import { useState } from 'react'
import type { HistoryTotalPoint } from '../../lib/budgetHistory'
import { formatCurrency, formatMonthLabel } from '../../lib/format'
import { TONE_AREA, TONE_FILL, TONE_STROKE } from './HistoryChart'
import type { StatTone } from './StatCard'

const WIDTH = 560
const HEIGHT = 240
const PADDING = 24

interface HistoryDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  points: HistoryTotalPoint[]
  tone?: StatTone
}

export function HistoryDetailDialog({ open, onOpenChange, title, points, tone = 'accent' }: HistoryDetailDialogProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const hasData = points.length >= 2

  const values = points.map((point) => point.total)
  const min = Math.min(...values, 0)
  const max = Math.max(...values, min + 1)
  const range = max - min || 1
  const innerHeight = HEIGHT - PADDING * 2
  const innerWidth = WIDTH - PADDING * 2
  const stepX = points.length > 1 ? innerWidth / (points.length - 1) : 0

  const coords = points.map((point, index) => ({
    x: PADDING + index * stepX,
    y: PADDING + innerHeight - ((point.total - min) / range) * innerHeight,
    point,
  }))

  const linePath = coords.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const areaPath = hasData
    ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${HEIGHT - PADDING} L${coords[0].x.toFixed(1)},${HEIGHT - PADDING} Z`
    : ''

  const handleMove = (event: React.MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * WIDTH
    let nearest = 0
    let bestDist = Infinity
    coords.forEach((coord, index) => {
      const dist = Math.abs(coord.x - x)
      if (dist < bestDist) {
        bestDist = dist
        nearest = index
      }
    })
    setHoverIndex(nearest)
  }

  const hovered = hoverIndex !== null ? coords[hoverIndex] : null

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setHoverIndex(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          {!hasData ? (
            <p className="text-foreground-muted text-sm">Necesitas al menos dos meses con datos para ver la evolución.</p>
          ) : (
            <div className="relative" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
              <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                className="h-full w-full"
                role="img"
                aria-label={`Evolución de ${title}`}
                onMouseMove={handleMove}
                onMouseLeave={() => setHoverIndex(null)}
              >
                <path d={areaPath} className={TONE_AREA[tone]} />
                <path
                  d={linePath}
                  className={`fill-none ${TONE_STROKE[tone]}`}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {hovered && (
                  <>
                    <line
                      x1={hovered.x}
                      y1={PADDING}
                      x2={hovered.x}
                      y2={HEIGHT - PADDING}
                      className="stroke-border-strong"
                      strokeWidth="1"
                      strokeDasharray="4 3"
                    />
                    <circle cx={hovered.x} cy={hovered.y} r="4.5" className={`${TONE_FILL[tone]} stroke-background`} strokeWidth="2" />
                  </>
                )}
              </svg>

              {hovered && (
                <div
                  className={`border-border bg-background-strong pointer-events-none absolute z-10 -translate-y-full rounded-md border px-2.5 py-1.5 text-xs whitespace-nowrap shadow-lg ${
                    hovered.x / WIDTH < 0.15 ? '' : hovered.x / WIDTH > 0.85 ? '-translate-x-full' : '-translate-x-1/2'
                  }`}
                  style={{
                    left: `${(hovered.x / WIDTH) * 100}%`,
                    top: `${(hovered.y / HEIGHT) * 100}%`,
                    marginTop: '-8px',
                  }}
                >
                  <p className="text-foreground-strong font-medium">{formatMonthLabel(hovered.point.month)}</p>
                  <p className="text-foreground-muted">{formatCurrency(hovered.point.total)}</p>
                </div>
              )}

              <div className="text-foreground-subtle mt-1 flex justify-between text-[11px]">
                <span>{formatMonthLabel(points[0].month)}</span>
                <span>{formatMonthLabel(points[points.length - 1].month)}</span>
              </div>
            </div>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
