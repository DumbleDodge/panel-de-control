import type { BudgetBalance } from '../types/budget'

export interface HistoryTotalPoint {
  month: string
  total: number
}

export function currentMonthKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function valueAtMonth(item: BudgetBalance, monthKey: string): number {
  const relevant = item.history.filter((point) => point.month <= monthKey)
  if (relevant.length === 0) return 0
  return relevant[relevant.length - 1].amount
}

export function existsAtMonth(item: BudgetBalance, monthKey: string): boolean {
  return item.history.some((point) => point.month <= monthKey)
}

export function aggregateHistory(items: BudgetBalance[]): HistoryTotalPoint[] {
  const monthsSet = new Set<string>()
  for (const item of items) {
    for (const point of item.history) monthsSet.add(point.month)
  }
  const months = [...monthsSet].sort()

  return months.map((month) => {
    const total = items.reduce((sum, item) => {
      const relevant = item.history.filter((point) => point.month <= month)
      if (relevant.length === 0) return sum
      return sum + relevant[relevant.length - 1].amount
    }, 0)
    return { month, total }
  })
}
