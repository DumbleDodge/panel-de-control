import { useCallback, useEffect, useState } from 'react'
import type { BalanceOwner, BudgetData, BudgetTransaction } from '../types/budget'
import * as api from './budgetApi'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: BudgetData }

export function useBudget() {
  const [state, setState] = useState<State>({ status: 'loading' })

  const refresh = useCallback(async () => {
    try {
      const data = await api.getBudget()
      setState({ status: 'ready', data })
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : 'Error desconocido' })
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addBalance = useCallback(
    async (
      type: 'savings' | 'investments',
      name: string,
      amount: number,
      invested?: number,
      month?: string,
      owner?: BalanceOwner,
    ) => {
      await api.addBalance(type, name, amount, invested, month, owner)
      await refresh()
    },
    [refresh],
  )

  const updateBalance = useCallback(
    async (id: string, name: string, amount: number, invested?: number, month?: string, owner?: BalanceOwner) => {
      await api.updateBalance(id, name, amount, invested, month, owner)
      await refresh()
    },
    [refresh],
  )

  const removeBalance = useCallback(
    async (id: string) => {
      await api.removeBalance(id)
      await refresh()
    },
    [refresh],
  )

  const addTransaction = useCallback(
    async (transaction: Omit<BudgetTransaction, 'id'>) => {
      await api.addTransaction(transaction)
      await refresh()
    },
    [refresh],
  )

  const updateTransaction = useCallback(
    async (id: string, transaction: Omit<BudgetTransaction, 'id'>) => {
      await api.updateTransaction(id, transaction)
      await refresh()
    },
    [refresh],
  )

  const removeTransaction = useCallback(
    async (id: string) => {
      await api.removeTransaction(id)
      await refresh()
    },
    [refresh],
  )

  const setMonthlyIncome = useCallback(
    async (month: string, amount: number) => {
      await api.setMonthlyIncome(month, amount)
      await refresh()
    },
    [refresh],
  )

  const setMonthlyMealCard = useCallback(
    async (month: string, amount: number) => {
      await api.setMonthlyMealCard(month, amount)
      await refresh()
    },
    [refresh],
  )

  return {
    state,
    addBalance,
    updateBalance,
    removeBalance,
    addTransaction,
    updateTransaction,
    removeTransaction,
    setMonthlyIncome,
    setMonthlyMealCard,
  }
}
