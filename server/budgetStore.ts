import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = process.env.PANEL_DATA_DIR ?? path.join(process.cwd(), 'data')
const BUDGET_PATH = path.join(DATA_DIR, 'budget.json')

export interface BudgetBalanceHistoryPoint {
  month: string
  amount: number
}

export type BalanceOwner = 'personal' | 'joint'

export interface BudgetBalance {
  id: string
  name: string
  amount: number
  invested?: number
  owner?: BalanceOwner
  history: BudgetBalanceHistoryPoint[]
}

export type TransactionType = 'income' | 'expense'

export interface BudgetTransaction {
  id: string
  type: TransactionType
  date: string
  category: string
  description?: string
  amount: number
}

export interface BudgetData {
  savings: BudgetBalance[]
  investments: BudgetBalance[]
  transactions: BudgetTransaction[]
  monthlyIncomes: Record<string, number>
  monthlyMealCards: Record<string, number>
}

const EMPTY_BUDGET: BudgetData = {
  savings: [],
  investments: [],
  transactions: [],
  monthlyIncomes: {},
  monthlyMealCards: {},
}

interface LegacyBudgetData {
  savings?: Array<Partial<BudgetBalance>>
  investments?: Array<Partial<BudgetBalance>>
  expenses?: Array<{ id: string; date: string; category: string; description?: string; amount: number }>
  transactions?: BudgetTransaction[]
  monthlyIncomes?: Record<string, number>
  monthlyMealCards?: Record<string, number>
}

export function normalizeBalance(balance: Partial<BudgetBalance>): BudgetBalance {
  const amount = balance.amount ?? 0
  return {
    id: balance.id ?? '',
    name: balance.name ?? '',
    amount,
    invested: balance.invested,
    owner: balance.owner,
    history: balance.history && balance.history.length > 0 ? balance.history : [{ month: currentMonthKey(), amount }],
  }
}

export function loadBudget(): BudgetData {
  try {
    const raw = fs.readFileSync(BUDGET_PATH, 'utf-8')
    const parsed = JSON.parse(raw) as LegacyBudgetData
    const transactions =
      parsed.transactions ?? parsed.expenses?.map((expense) => ({ ...expense, type: 'expense' as const })) ?? []
    return {
      savings: (parsed.savings ?? []).map(normalizeBalance),
      investments: (parsed.investments ?? []).map(normalizeBalance),
      transactions,
      monthlyIncomes: parsed.monthlyIncomes ?? {},
      monthlyMealCards: parsed.monthlyMealCards ?? {},
    }
  } catch {
    return EMPTY_BUDGET
  }
}

export function saveBudget(data: BudgetData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const json = JSON.stringify(data, null, 2)
  const tmpPath = `${BUDGET_PATH}.tmp`
  fs.writeFileSync(tmpPath, json, 'utf-8')
  fs.renameSync(tmpPath, BUDGET_PATH)
}

export function currentMonthKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function upsertHistoryPoint(
  history: BudgetBalanceHistoryPoint[],
  amount: number,
  month: string = currentMonthKey(),
): BudgetBalanceHistoryPoint[] {
  const next = history.filter((point) => point.month !== month)
  next.push({ month, amount })
  next.sort((a, b) => a.month.localeCompare(b.month))
  return next
}

export function latestAmount(history: BudgetBalanceHistoryPoint[], fallback: number): number {
  if (history.length === 0) return fallback
  return history[history.length - 1].amount
}

export function isValidMonthKey(month: unknown): month is string {
  return typeof month === 'string' && /^\d{4}-\d{2}$/.test(month)
}
