import { Button } from '@appica/ui-react/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@appica/ui-react/dialog'
import { Field, FieldLabel } from '@appica/ui-react/field'
import { Input } from '@appica/ui-react/input'
import { useEffect, useState } from 'react'
import type { BudgetTransaction, TransactionType } from '../../types/budget'

const DEFAULT_EXPENSE_CATEGORIES = ['Comida', 'Transporte', 'Vivienda', 'Suscripciones', 'Ocio', 'Salud', 'Otros']
const DEFAULT_INCOME_CATEGORIES = ['Nómina', 'Extra', 'Reembolso', 'Regalo', 'Otros']

interface TransactionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValue: BudgetTransaction | null
  defaultType: TransactionType
  defaultDate: string
  categories: string[]
  onSubmit: (transaction: Omit<BudgetTransaction, 'id'>) => void
}

const EMPTY_FORM = { type: 'expense' as TransactionType, date: '', category: '', description: '', amount: '' }

export function TransactionFormDialog({
  open,
  onOpenChange,
  initialValue,
  defaultType,
  defaultDate,
  categories,
  onSubmit,
}: TransactionFormDialogProps) {
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (open) {
      setForm(
        initialValue
          ? {
              type: initialValue.type,
              date: initialValue.date,
              category: initialValue.category,
              description: initialValue.description ?? '',
              amount: String(initialValue.amount),
            }
          : { ...EMPTY_FORM, type: defaultType, date: defaultDate },
      )
    }
  }, [open, initialValue, defaultType, defaultDate])

  const parsedAmount = Number(form.amount.replace(',', '.'))
  const isValid = form.date.length > 0 && form.category.trim().length > 0 && form.amount.trim().length > 0 && !Number.isNaN(parsedAmount)

  const handleSubmit = () => {
    if (!isValid) return
    onSubmit({
      type: form.type,
      date: form.date,
      category: form.category.trim(),
      description: form.description.trim() || undefined,
      amount: Math.abs(parsedAmount),
    })
    onOpenChange(false)
  }

  const defaultCategories = form.type === 'income' ? DEFAULT_INCOME_CATEGORIES : DEFAULT_EXPENSE_CATEGORIES
  const suggestions = [...new Set([...categories, ...defaultCategories])]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{initialValue ? 'Editar transacción' : 'Añadir transacción'}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <div>
            <p className="text-foreground mb-2 text-sm font-medium">Tipo</p>
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant={form.type === 'income' ? 'secondary' : 'outline'}
                onClick={() => setForm((prev) => ({ ...prev, type: 'income' }))}
              >
                Ingreso
              </Button>
              <Button
                size="sm"
                variant={form.type === 'expense' ? 'secondary' : 'outline'}
                onClick={() => setForm((prev) => ({ ...prev, type: 'expense' }))}
              >
                Gasto
              </Button>
            </div>
          </div>

          <Field className="w-full">
            <FieldLabel>Fecha</FieldLabel>
            <Input type="date" value={form.date} onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))} />
          </Field>

          <Field className="w-full">
            <FieldLabel>Categoría</FieldLabel>
            <Input
              list="transaction-category-suggestions"
              placeholder={form.type === 'income' ? 'p. ej. Nómina' : 'p. ej. Comida'}
              value={form.category}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
            />
            <datalist id="transaction-category-suggestions">
              {suggestions.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </Field>

          <Field className="w-full">
            <FieldLabel>Importe (€)</FieldLabel>
            <Input
              type="number"
              step="0.01"
              inputMode="decimal"
              placeholder="0,00"
              value={form.amount}
              onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
            />
          </Field>

          <Field className="w-full">
            <FieldLabel>Descripción (opcional)</FieldLabel>
            <Input
              placeholder="p. ej. Compra semanal"
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline">Cancelar</Button>} />
          <Button onClick={handleSubmit} disabled={!isValid}>
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
