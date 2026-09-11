import { Pencil, Plus, Trash } from '@appica/icons-react'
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
import { Button } from '@appica/ui-react/button'
import { useState } from 'react'
import { existsAtMonth, valueAtMonth } from '../../lib/budgetHistory'
import { formatCurrency, percent } from '../../lib/format'
import type { BalanceOwner, BudgetBalance } from '../../types/budget'
import { BalanceFormDialog } from './BalanceFormDialog'

interface BalanceSectionProps {
  title: string
  type: 'savings' | 'investments'
  items: BudgetBalance[]
  monthKey: string
  onAdd: (name: string, amount: number, invested: number | undefined, month: string, owner: BalanceOwner | undefined) => void
  onUpdate: (
    id: string,
    name: string,
    amount: number,
    invested: number | undefined,
    month: string,
    owner: BalanceOwner | undefined,
  ) => void
  onRemove: (id: string) => void
}

export function BalanceSection({ title, type, items, monthKey, onAdd, onUpdate, onRemove }: BalanceSectionProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<BudgetBalance | null>(null)
  const showInvested = type === 'investments'
  const showOwner = type === 'savings'

  const visibleItems = items.filter((item) => existsAtMonth(item, monthKey))
  const total = visibleItems.reduce((sum, item) => sum + valueAtMonth(item, monthKey), 0)
  const totalInvested = visibleItems.reduce((sum, item) => sum + (item.invested ?? 0), 0)
  const profit = total - totalInvested
  const totalJoint = showOwner
    ? visibleItems.filter((item) => item.owner === 'joint').reduce((sum, item) => sum + valueAtMonth(item, monthKey), 0)
    : 0
  const totalPersonal = total - totalJoint
  // The headline total excludes joint savings — that money isn't fully "yours", it's shown separately below.
  const headlineTotal = showOwner ? totalPersonal : total

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (item: BudgetBalance) => {
    setEditing(item)
    setFormOpen(true)
  }

  const handleSubmit = (name: string, amount: number, invested: number | undefined, owner: BalanceOwner | undefined) => {
    if (editing) onUpdate(editing.id, name, amount, invested, monthKey, owner)
    else onAdd(name, amount, invested, monthKey, owner)
  }

  return (
    <section className="border-border bg-background rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-foreground-strong text-sm font-semibold">{title}</h2>
          <p className="text-foreground-strong text-lg font-semibold">{formatCurrency(headlineTotal)}</p>
          {showOwner && totalJoint > 0 && (
            <p className="text-foreground-muted text-xs">+ Cuenta conjunta {formatCurrency(totalJoint)} (no incluida arriba)</p>
          )}
          {showInvested && totalInvested > 0 && (
            <p className="text-foreground-muted text-xs">
              Invertido {formatCurrency(totalInvested)} ·{' '}
              <span className={profit >= 0 ? 'text-success' : 'text-error'}>
                {profit >= 0 ? '+' : ''}
                {formatCurrency(profit)} ({percent(profit, totalInvested)}%)
              </span>
            </p>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={openAdd}>
          <Plus data-icon="start" />
          Añadir
        </Button>
      </div>

      {visibleItems.length === 0 ? (
        <p className="text-foreground-muted mt-3 text-sm">
          {items.length === 0 ? 'Todavía no has añadido nada aquí.' : 'Todavía no había nada registrado este mes.'}
        </p>
      ) : (
        <ul className="border-border divide-border mt-3 divide-y overflow-hidden rounded-md border">
          {visibleItems.map((item) => {
            const monthAmount = valueAtMonth(item, monthKey)
            const itemProfit = showInvested && item.invested !== undefined ? monthAmount - item.invested : null
            return (
              <li key={item.id} className="flex items-center gap-2 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-sm">
                    {item.name}
                    {showOwner && item.owner === 'joint' && (
                      <span className="text-foreground-muted"> · Cuenta conjunta</span>
                    )}
                  </p>
                  {itemProfit !== null && (
                    <p className={`text-xs ${itemProfit >= 0 ? 'text-success' : 'text-error'}`}>
                      {itemProfit >= 0 ? '+' : ''}
                      {formatCurrency(itemProfit)}
                    </p>
                  )}
                </div>
                <span className="text-foreground-muted shrink-0 text-sm tabular-nums">{formatCurrency(monthAmount)}</span>
                <Button variant="ghost" size="icon-sm" aria-label={`Editar ${item.name}`} onClick={() => openEdit(item)}>
                  <Pencil />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button variant="ghost" size="icon-sm" aria-label={`Eliminar ${item.name}`}>
                        <Trash />
                      </Button>
                    }
                  />
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Eliminar «{item.name}»?</AlertDialogTitle>
                      <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogClose render={<Button variant="soft">Cancelar</Button>} />
                      <AlertDialogClose
                        render={
                          <Button variant="destructive" onClick={() => onRemove(item.id)}>
                            Eliminar
                          </Button>
                        }
                      />
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </li>
            )
          })}
        </ul>
      )}

      <BalanceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editing ? `Editar ${title.toLowerCase()}` : `Añadir a ${title.toLowerCase()}`}
        initialValue={editing ? { ...editing, amount: valueAtMonth(editing, monthKey) } : null}
        showInvested={showInvested}
        showOwner={showOwner}
        onSubmit={handleSubmit}
      />
    </section>
  )
}
