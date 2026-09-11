import type { BalanceOwner, BudgetBalance, BudgetData, BudgetTransaction } from '../types/budget'
import { parseJson, parseVoid } from './api'

export function getBudget(): Promise<BudgetData> {
  return fetch('/api/budget').then((res) => parseJson<BudgetData>(res))
}

export function importBudget(data: BudgetData): Promise<BudgetData> {
  return fetch('/api/budget/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then((res) => parseJson<BudgetData>(res))
}

export function addBalance(
  type: 'savings' | 'investments',
  name: string,
  amount: number,
  invested?: number,
  month?: string,
  owner?: BalanceOwner,
): Promise<BudgetBalance> {
  return fetch('/api/budget/balances', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, name, amount, invested, month, owner }),
  }).then((res) => parseJson<BudgetBalance>(res))
}

export function updateBalance(
  id: string,
  name: string,
  amount: number,
  invested?: number,
  month?: string,
  owner?: BalanceOwner,
): Promise<BudgetBalance> {
  return fetch(`/api/budget/balances/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, amount, invested, month, owner }),
  }).then((res) => parseJson<BudgetBalance>(res))
}

export function removeBalance(id: string): Promise<void> {
  return fetch(`/api/budget/balances/${id}`, { method: 'DELETE' }).then(parseVoid)
}

export function addTransaction(transaction: Omit<BudgetTransaction, 'id'>): Promise<BudgetTransaction> {
  return fetch('/api/budget/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transaction),
  }).then((res) => parseJson<BudgetTransaction>(res))
}

export function updateTransaction(id: string, transaction: Omit<BudgetTransaction, 'id'>): Promise<BudgetTransaction> {
  return fetch(`/api/budget/transactions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transaction),
  }).then((res) => parseJson<BudgetTransaction>(res))
}

export function removeTransaction(id: string): Promise<void> {
  return fetch(`/api/budget/transactions/${id}`, { method: 'DELETE' }).then(parseVoid)
}

export function setMonthlyIncome(month: string, amount: number): Promise<{ month: string; amount: number }> {
  return fetch('/api/budget/monthly-income', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ month, amount }),
  }).then((res) => parseJson<{ month: string; amount: number }>(res))
}

export function setMonthlyMealCard(month: string, amount: number): Promise<{ month: string; amount: number }> {
  return fetch('/api/budget/monthly-meal-card', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ month, amount }),
  }).then((res) => parseJson<{ month: string; amount: number }>(res))
}
