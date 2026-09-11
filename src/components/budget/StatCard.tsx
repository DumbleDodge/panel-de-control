import type { ComponentType } from 'react'
import type { HistoryTotalPoint } from '../../lib/budgetHistory'
import { HistoryChart } from './HistoryChart'

export type StatTone = 'default' | 'accent' | 'info' | 'success' | 'warning' | 'error'

interface StatCardProps {
  label: string
  value: string
  tone?: StatTone
  icon?: ComponentType<{ className?: string }>
  history?: HistoryTotalPoint[]
  onClick?: () => void
}

const TONE_STYLES: Record<StatTone, { text: string; badgeBg: string; badgeText: string; wash: string }> = {
  default: { text: 'text-foreground-strong', badgeBg: 'bg-background-muted', badgeText: 'text-foreground-muted', wash: '' },
  accent: { text: 'text-primary', badgeBg: 'bg-primary-soft', badgeText: 'text-primary', wash: 'bg-primary/5' },
  info: { text: 'text-info', badgeBg: 'bg-info-soft', badgeText: 'text-info', wash: 'bg-info/5' },
  success: { text: 'text-success', badgeBg: 'bg-success-soft', badgeText: 'text-success', wash: 'bg-success/5' },
  warning: { text: 'text-warning', badgeBg: 'bg-warning-soft', badgeText: 'text-warning', wash: 'bg-warning/5' },
  error: { text: 'text-error', badgeBg: 'bg-error-soft', badgeText: 'text-error', wash: 'bg-error/5' },
}

export function StatCard({ label, value, tone = 'default', icon: Icon, history, onClick }: StatCardProps) {
  const styles = TONE_STYLES[tone]

  const content = (
    <>
      {styles.wash && <div className={`absolute inset-0 rounded-lg ${styles.wash}`} />}
      <div className="relative flex items-start justify-between gap-2">
        <p className="text-foreground-muted text-xs font-semibold tracking-wide uppercase">{label}</p>
        {Icon && (
          <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${styles.badgeBg} ${styles.badgeText}`}>
            <Icon className="size-3.5" />
          </span>
        )}
      </div>
      <p className={`relative mt-1 text-2xl font-semibold ${styles.text}`}>{value}</p>
      {history && (
        <div className="relative">
          <HistoryChart points={history} compact tone={tone} />
        </div>
      )}
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="border-border bg-background hover:border-primary/50 relative w-full overflow-hidden rounded-lg border p-4 text-left transition-colors"
      >
        {content}
      </button>
    )
  }

  return <div className="border-border bg-background relative overflow-hidden rounded-lg border p-4">{content}</div>
}
