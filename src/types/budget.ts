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
