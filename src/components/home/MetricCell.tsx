import { Meter, MeterProgress } from '@appica/ui-react/meter'

export function MetricCell({
  percentValue,
  detail,
  low = 70,
  high = 90,
  barClassName = 'w-14 shrink-0',
}: {
  percentValue: number
  detail?: string
  low?: number
  high?: number
  barClassName?: string
}) {
  return (
    <div className="flex items-center gap-2">
      <Meter value={percentValue} low={low} high={high} optimum={0} className={barClassName}>
        <MeterProgress className="h-1.5" />
      </Meter>
      <span className="text-foreground-muted shrink-0 text-xs tabular-nums whitespace-nowrap">
        {percentValue}%{detail && <span className="text-foreground-subtle"> ({detail})</span>}
      </span>
    </div>
  )
}
