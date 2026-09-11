import { ArrowDownCircle, ArrowUpCircle, ChevronLeft, ChevronRight, Pencil, Plus, Target, Trash } from '@appica/icons-react'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@appica/ui-react/alert-dialog'
import { Badge } from '@appica/ui-react/badge'
import { Button } from '@appica/ui-react/button'
import { Field, FieldLabel } from '@appica/ui-react/field'
import { Input } from '@appica/ui-react/input'
import { Meter, MeterProgress } from '@appica/ui-react/meter'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@appica/ui-react/table'
import { useEffect, useMemo, useState } from 'react'
import { formatCurrency, formatMonthLabel, percent } from '../../lib/format'
import { currentMonthKey } from '../../lib/budgetHistory'
import type { BalanceOwner, BudgetBalance, BudgetTransaction, TransactionType } from '../../types/budget'
import { BalanceSection } from './BalanceSection'
import { StatCard } from './StatCard'
import { TransactionFormDialog } from './TransactionFormDialog'

function shiftMonth(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split('-').map(Number)
  const date = new Date(year, month - 1 + delta, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

const DEFAULT_MEAL_CARD = 150

interface TransactionsSectionProps {
  transactions: BudgetTransaction[]
  monthlyIncomes: Record<string, number>
  monthlyMealCards: Record<string, number>
  savings: BudgetBalance[]
  investments: BudgetBalance[]
  onAdd: (transaction: Omit<BudgetTransaction, 'id'>) => void
  onUpdate: (id: string, transaction: Omit<BudgetTransaction, 'id'>) => void
  onRemove: (id: string) => void
  onSetMonthlyIncome: (month: string, amount: number) => void
  onSetMonthlyMealCard: (month: string, amount: number) => void
  onAddBalance: (
    type: 'savings' | 'investments',
    name: string,
    amount: number,
    invested: number | undefined,
    month: string,
    owner: BalanceOwner | undefined,
  ) => void
  onUpdateBalance: (
    id: string,
    name: string,
    amount: number,
    invested: number | undefined,
    month: string,
    owner: BalanceOwner | undefined,
  ) => void
  onRemoveBalance: (id: string) => void
}

export function TransactionsSection({
  transactions,
  monthlyIncomes,
  monthlyMealCards,
  savings,
  investments,
  onAdd,
  onUpdate,
  onRemove,
  onSetMonthlyIncome,
  onSetMonthlyMealCard,
  onAddBalance,
  onUpdateBalance,
  onRemoveBalance,
}: TransactionsSectionProps) {
  const [monthKey, setMonthKey] = useState(currentMonthKey())
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<BudgetTransaction | null>(null)
  const [salaryInput, setSalaryInput] = useState('')
  const [mealCardInput, setMealCardInput] = useState('')

  useEffect(() => {
    setSalaryInput(monthlyIncomes[monthKey] ? String(monthlyIncomes[monthKey]) : '')
    setMealCardInput(String(monthlyMealCards[monthKey] ?? DEFAULT_MEAL_CARD))
  }, [monthKey, monthlyIncomes, monthlyMealCards])

  const monthTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.date.slice(0, 7) === monthKey).sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, monthKey],
  )
  const incomeTotal = monthTransactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const expenseTotal = monthTransactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const salary = monthlyIncomes[monthKey] ?? 0
  const mealCard = monthlyMealCards[monthKey] ?? DEFAULT_MEAL_CARD
  const monthlyBudget = salary + mealCard + incomeTotal - expenseTotal

  const categoryTotals = useMemo(() => {
    const totals = new Map<string, number>()
    for (const transaction of monthTransactions) {
      if (transaction.type !== 'expense') continue
      totals.set(transaction.category, (totals.get(transaction.category) ?? 0) + transaction.amount)
    }
    return [...totals.entries()].sort((a, b) => b[1] - a[1])
  }, [monthTransactions])

  const allCategories = useMemo(() => [...new Set(transactions.map((transaction) => transaction.category))], [transactions])

  const [pendingType, setPendingType] = useState<TransactionType>('expense')

  const openAdd = (type: TransactionType) => {
    setEditing(null)
    setPendingType(type)
    setFormOpen(true)
  }

  const openEdit = (transaction: BudgetTransaction) => {
    setEditing(transaction)
    setFormOpen(true)
  }

  const handleSubmit = (transaction: Omit<BudgetTransaction, 'id'>) => {
    if (editing) onUpdate(editing.id, transaction)
    else onAdd(transaction)
  }

  const handleSalaryBlur = () => {
    const parsed = Number(salaryInput.replace(',', '.'))
    onSetMonthlyIncome(monthKey, Number.isNaN(parsed) ? 0 : parsed)
  }

  const handleMealCardBlur = () => {
    const parsed = Number(mealCardInput.replace(',', '.'))
    onSetMonthlyMealCard(monthKey, Number.isNaN(parsed) ? 0 : parsed)
  }

  const defaultDate = monthKey === currentMonthKey() ? new Date().toISOString().slice(0, 10) : `${monthKey}-01`

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <h2 className="text-foreground-strong text-sm font-semibold tracking-wide uppercase">Transacciones</h2>
            <div className="mt-1 flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" aria-label="Mes anterior" onClick={() => setMonthKey((prev) => shiftMonth(prev, -1))}>
                <ChevronLeft />
              </Button>
              <span className="text-foreground-strong min-w-36 text-center text-sm font-medium">{formatMonthLabel(monthKey)}</span>
              <Button variant="ghost" size="icon-sm" aria-label="Mes siguiente" onClick={() => setMonthKey((prev) => shiftMonth(prev, 1))}>
                <ChevronRight />
              </Button>
            </div>
          </div>
          <Field>
            <FieldLabel>Sueldo mensual (€)</FieldLabel>
            <Input
              type="number"
              step="0.01"
              inputMode="decimal"
              placeholder="0,00"
              value={salaryInput}
              onChange={(event) => setSalaryInput(event.target.value)}
              onBlur={handleSalaryBlur}
              className="w-36"
            />
          </Field>
          <Field>
            <FieldLabel>Tarjeta comida (€)</FieldLabel>
            <Input
              type="number"
              step="0.01"
              inputMode="decimal"
              placeholder="150,00"
              value={mealCardInput}
              onChange={(event) => setMealCardInput(event.target.value)}
              onBlur={handleMealCardBlur}
              className="w-36"
            />
          </Field>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => openAdd('income')}>
            <Plus data-icon="start" />
            Ingreso
          </Button>
          <Button onClick={() => openAdd('expense')}>
            <Plus data-icon="start" />
            Gasto
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BalanceSection
          title="Ahorros"
          type="savings"
          items={savings}
          monthKey={monthKey}
          onAdd={(name, amount, invested, month, owner) => onAddBalance('savings', name, amount, invested, month, owner)}
          onUpdate={onUpdateBalance}
          onRemove={onRemoveBalance}
        />
        <BalanceSection
          title="Inversiones"
          type="investments"
          items={investments}
          monthKey={monthKey}
          onAdd={(name, amount, invested, month, owner) => onAddBalance('investments', name, amount, invested, month, owner)}
          onUpdate={onUpdateBalance}
          onRemove={onRemoveBalance}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Ingresos del mes" value={formatCurrency(salary + mealCard + incomeTotal)} tone="success" icon={ArrowUpCircle} />
        <StatCard label="Gastos del mes" value={formatCurrency(expenseTotal)} tone="error" icon={ArrowDownCircle} />
        <StatCard
          label="Presupuesto mensual"
          value={formatCurrency(monthlyBudget)}
          tone={monthlyBudget >= 0 ? 'success' : 'error'}
          icon={Target}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="border-border bg-background rounded-lg border">
          {monthTransactions.length === 0 ? (
            <p className="text-foreground-muted p-6 text-center text-sm">No hay transacciones registradas este mes.</p>
          ) : (
            <Table
              size="sm"
              hoverableRows
              stripedRows
              className="border-none [&>thead>tr>th]:bg-background-strong [&>tbody>tr:nth-child(2n)]:bg-background-muted/40"
            >
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead className="w-full">Descripción</TableHead>
                  <TableHead className="text-end">Importe</TableHead>
                  <TableHead className="text-end">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="whitespace-nowrap">{transaction.date}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Badge variant={transaction.type === 'income' ? 'success' : 'soft'} size="sm">
                        {transaction.type === 'income' ? 'Ingreso' : 'Gasto'}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{transaction.category}</TableCell>
                    <TableCell className="text-foreground-muted">{transaction.description ?? '-'}</TableCell>
                    <TableCell
                      className={`text-end whitespace-nowrap font-medium ${transaction.type === 'income' ? 'text-success' : 'text-error'}`}
                    >
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                    <TableCell className="text-end whitespace-nowrap">
                      <Button variant="ghost" size="icon-sm" aria-label="Editar transacción" onClick={() => openEdit(transaction)}>
                        <Pencil />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button variant="ghost" size="icon-sm" aria-label="Eliminar transacción">
                              <Trash />
                            </Button>
                          }
                        />
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar esta transacción?</AlertDialogTitle>
                            <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogClose render={<Button variant="soft">Cancelar</Button>} />
                            <AlertDialogClose
                              render={
                                <Button variant="destructive" onClick={() => onRemove(transaction.id)}>
                                  Eliminar
                                </Button>
                              }
                            />
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        <div className="border-border bg-background rounded-lg border p-4">
          <h3 className="text-foreground-strong text-sm font-semibold">Gastos por categoría</h3>
          {categoryTotals.length === 0 ? (
            <p className="text-foreground-muted mt-2 text-sm">Sin datos todavía.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {categoryTotals.map(([category, amount]) => (
                <li key={category}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground truncate">{category}</span>
                    <span className="text-foreground-muted shrink-0 tabular-nums">{formatCurrency(amount)}</span>
                  </div>
                  <Meter value={percent(amount, expenseTotal)} className="mt-1">
                    <MeterProgress className="h-1.5" />
                  </Meter>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <TransactionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initialValue={editing}
        defaultType={pendingType}
        defaultDate={defaultDate}
        categories={allCategories}
        onSubmit={handleSubmit}
      />
    </section>
  )
}
