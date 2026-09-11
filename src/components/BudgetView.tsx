import { AlertTriangle, Sparkles, TrendingUp, Users, Wallet } from '@appica/icons-react'
import { Alert, AlertDescription, AlertIcon, AlertTitle } from '@appica/ui-react/alert'
import { Skeleton } from '@appica/ui-react/skeleton'
import { useMemo, useState } from 'react'
import { StatCard, type StatTone } from './budget/StatCard'
import { TransactionsSection } from './budget/TransactionsSection'
import { HistoryDetailDialog } from './budget/HistoryDetailDialog'
import { aggregateHistory, currentMonthKey, existsAtMonth, valueAtMonth, type HistoryTotalPoint } from '../lib/budgetHistory'
import { formatCurrency } from '../lib/format'
import { useBudget } from '../lib/useBudget'
import type { BudgetBalance } from '../types/budget'

export function BudgetView() {
  const {
    state,
    addBalance,
    updateBalance,
    removeBalance,
    addTransaction,
    updateTransaction,
    removeTransaction,
    setMonthlyIncome,
    setMonthlyMealCard,
  } = useBudget()

  const [detail, setDetail] = useState<{ title: string; points: HistoryTotalPoint[]; tone: StatTone } | null>(null)

  const savings: BudgetBalance[] = state.status === 'ready' ? state.data.savings : []
  const investments: BudgetBalance[] = state.status === 'ready' ? state.data.investments : []
  const jointSavings = useMemo(() => savings.filter((item) => item.owner === 'joint'), [savings])
  const personalSavings = useMemo(() => savings.filter((item) => item.owner !== 'joint'), [savings])

  const savingsHistory = useMemo(() => aggregateHistory(personalSavings), [personalSavings])
  const investmentsHistory = useMemo(() => aggregateHistory(investments), [investments])
  const jointHistory = useMemo(() => aggregateHistory(jointSavings), [jointSavings])
  const netWorthHistory = useMemo(() => aggregateHistory([...savings, ...investments]), [savings, investments])

  return (
    <div className="h-full w-full overflow-y-auto p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <div>
          <h1 className="text-foreground-strong text-xl font-semibold">Presupuesto</h1>
          <p className="text-foreground-muted mt-1 text-sm">Ahorros, inversiones y transacciones, todo en un sitio.</p>
        </div>

        {state.status === 'loading' && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
          </div>
        )}

        {state.status === 'error' && (
          <Alert variant="error">
            <AlertIcon>
              <AlertTriangle />
            </AlertIcon>
            <AlertTitle>No se ha podido cargar el presupuesto</AlertTitle>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}

        {state.status === 'ready' && (
          <>
            {(() => {
              const month = currentMonthKey()
              const sumAtMonth = (items: BudgetBalance[]) =>
                items.filter((item) => existsAtMonth(item, month)).reduce((sum, item) => sum + valueAtMonth(item, month), 0)

              const totalPersonalSavings = sumAtMonth(personalSavings)
              const totalInvestments = sumAtMonth(investments)
              const totalJoint = sumAtMonth(jointSavings)
              const totalNetWorth = totalPersonalSavings + totalJoint + totalInvestments

              return (
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <StatCard
                    label="Ahorros"
                    value={formatCurrency(totalPersonalSavings)}
                    tone="info"
                    icon={Wallet}
                    history={savingsHistory}
                    onClick={() => setDetail({ title: 'Ahorros', points: savingsHistory, tone: 'info' })}
                  />
                  <StatCard
                    label="Inversiones"
                    value={formatCurrency(totalInvestments)}
                    tone="success"
                    icon={TrendingUp}
                    history={investmentsHistory}
                    onClick={() => setDetail({ title: 'Inversiones', points: investmentsHistory, tone: 'success' })}
                  />
                  <StatCard
                    label="Cuenta conjunta"
                    value={formatCurrency(totalJoint)}
                    tone="warning"
                    icon={Users}
                    history={jointHistory}
                    onClick={() => setDetail({ title: 'Cuenta conjunta', points: jointHistory, tone: 'warning' })}
                  />
                  <StatCard
                    label="Patrimonio total"
                    value={formatCurrency(totalNetWorth)}
                    tone="accent"
                    icon={Sparkles}
                    history={netWorthHistory}
                    onClick={() => setDetail({ title: 'Patrimonio total', points: netWorthHistory, tone: 'accent' })}
                  />
                </div>
              )
            })()}

            <TransactionsSection
              transactions={state.data.transactions}
              monthlyIncomes={state.data.monthlyIncomes}
              monthlyMealCards={state.data.monthlyMealCards}
              savings={state.data.savings}
              investments={state.data.investments}
              onAdd={addTransaction}
              onUpdate={updateTransaction}
              onRemove={removeTransaction}
              onSetMonthlyIncome={setMonthlyIncome}
              onSetMonthlyMealCard={setMonthlyMealCard}
              onAddBalance={addBalance}
              onUpdateBalance={updateBalance}
              onRemoveBalance={removeBalance}
            />
          </>
        )}
      </div>

      <HistoryDetailDialog
        open={detail !== null}
        onOpenChange={(open) => {
          if (!open) setDetail(null)
        }}
        title={detail?.title ?? ''}
        points={detail?.points ?? []}
        tone={detail?.tone ?? 'accent'}
      />
    </div>
  )
}
