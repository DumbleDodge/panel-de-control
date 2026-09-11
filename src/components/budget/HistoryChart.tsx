import { formatCurrency, formatMonthLabel } from '../../lib/format'
import type { HistoryTotalPoint } from '../../lib/budgetHistory'
import type { StatTone } from './StatCard'

const WIDTH = 280
const HEIGHT = 56
const PADDING = 6

export const TONE_STROKE: Record<StatTone, string> = {
  default: 'stroke-foreground-muted',
  accent: 'stroke-primary',
  info: 'stroke-info',
  success: 'stroke-success',
  warning: 'stroke-warning',
  error: 'stroke-error',
}

export const TONE_FILL: Record<StatTone, string> = {
  default: 'fill-foreground-muted',
  accent: 'fill-primary',
  info: 'fill-info',
  success: 'fill-success',
  warning: 'fill-warning',
  error: 'fill-error',
}

export const TONE_AREA: Record<StatTone, string> = {
  default: 'fill-foreground-muted/10',
  accent: 'fill-primary/10',
  info: 'fill-info/15',
  success: 'fill-success/15',
  warning: 'fill-warning/15',
  error: 'fill-error/15',
}

interface HistoryChartProps {
  points: HistoryTotalPoint[]
  compact?: boolean
  tone?: StatTone
}

export function HistoryChart({ points, compact, tone = 'accent' }: HistoryChartProps) {
  if (points.length < 2) {
    if (compact) return null
    return <p className="text-foreground-muted mt-3 text-xs">Necesitas al menos dos meses con datos para ver la evolución.</p>
  }

  const values = points.map((point) => point.total)
  const min = Math.min(...values, 0)
  const max = Math.max(...values, min + 1)
  const range = max - min || 1
  const innerHeight = HEIGHT - PADDING * 2
  const stepX = points.length > 1 ? (WIDTH - PADDING * 2) / (points.length - 1) : 0

  const coords = points.map((point, index) => {
    const x = PADDING + index * stepX
    const y = PADDING + innerHeight - ((point.total - min) / range) * innerHeight
    return { x, y, point }
  })

  const linePath = coords.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${HEIGHT} L${coords[0].x.toFixed(1)},${HEIGHT} Z`

  return (
    <div className={compact ? 'mt-2' : 'mt-3'}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={compact ? 'h-8 w-full' : 'w-full'}
        preserveAspectRatio="none"
        role="img"
        aria-label="Evolución mensual"
      >
        <path d={areaPath} className={TONE_AREA[tone]} />
        <path d={linePath} className={`fill-none ${TONE_STROKE[tone]}`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {!compact &&
          coords.map(({ x, y, point }) => (
            <circle key={point.month} cx={x} cy={y} r="2.5" className={TONE_FILL[tone]}>
              <title>
                {formatMonthLabel(point.month)}: {formatCurrency(point.total)}
              </title>
            </circle>
          ))}
      </svg>
      {!compact && (
        <div className="text-foreground-subtle mt-1 flex justify-between text-[11px]">
          <span>{formatMonthLabel(points[0].month)}</span>
          <span>{formatMonthLabel(points[points.length - 1].month)}</span>
        </div>
      )}
    </div>
  )
}
