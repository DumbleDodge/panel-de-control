import type { ComponentType } from 'react'

export type SectionTone = 'info' | 'success' | 'warning' | 'error'

const TONE_STYLES: Record<SectionTone, string> = {
  info: 'bg-info-soft text-info',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  error: 'bg-error-soft text-error',
}

interface SectionHeadingProps {
  title: string
  icon: ComponentType<{ className?: string }>
  tone: SectionTone
}

export function SectionHeading({ title, icon: Icon, tone }: SectionHeadingProps) {
  return (
    <div className="flex items-center gap-2">
      <span className={`flex size-6 shrink-0 items-center justify-center rounded-md ${TONE_STYLES[tone]}`}>
        <Icon className="size-3.5" />
      </span>
      <h2 className="text-foreground-strong text-sm font-semibold tracking-wide uppercase">{title}</h2>
    </div>
  )
}
