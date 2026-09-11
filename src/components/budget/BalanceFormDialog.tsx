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
import type { BalanceOwner, BudgetBalance } from '../../types/budget'

interface BalanceFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  initialValue: BudgetBalance | null
  showInvested: boolean
  showOwner: boolean
  onSubmit: (name: string, amount: number, invested: number | undefined, owner: BalanceOwner | undefined) => void
}

export function BalanceFormDialog({
  open,
  onOpenChange,
  title,
  initialValue,
  showInvested,
  showOwner,
  onSubmit,
}: BalanceFormDialogProps) {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [invested, setInvested] = useState('')
  const [owner, setOwner] = useState<BalanceOwner>('personal')

  useEffect(() => {
    if (open) {
      setName(initialValue?.name ?? '')
      setAmount(initialValue ? String(initialValue.amount) : '')
      setInvested(initialValue?.invested !== undefined ? String(initialValue.invested) : '')
      setOwner(initialValue?.owner ?? 'personal')
    }
  }, [open, initialValue])

  const parsedAmount = Number(amount.replace(',', '.'))
  const parsedInvested = invested.trim() ? Number(invested.replace(',', '.')) : undefined
  const isValid =
    name.trim().length > 0 &&
    amount.trim().length > 0 &&
    !Number.isNaN(parsedAmount) &&
    (parsedInvested === undefined || !Number.isNaN(parsedInvested))

  const handleSubmit = () => {
    if (!isValid) return
    onSubmit(name.trim(), parsedAmount, parsedInvested, showOwner ? owner : undefined)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <Field className="w-full">
            <FieldLabel>Nombre</FieldLabel>
            <Input placeholder="p. ej. Cuenta principal" value={name} onChange={(event) => setName(event.target.value)} />
          </Field>

          {showOwner && (
            <div>
              <p className="text-foreground mb-2 text-sm font-medium">¿Para quién?</p>
              <div className="flex items-center gap-1">
                <Button size="sm" variant={owner === 'personal' ? 'secondary' : 'outline'} onClick={() => setOwner('personal')}>
                  Para mí
                </Button>
                <Button size="sm" variant={owner === 'joint' ? 'secondary' : 'outline'} onClick={() => setOwner('joint')}>
                  Cuenta conjunta
                </Button>
              </div>
            </div>
          )}

          <Field className="w-full">
            <FieldLabel>Valor actual (€)</FieldLabel>
            <Input
              type="number"
              step="0.01"
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </Field>
          {showInvested && (
            <Field className="w-full">
              <FieldLabel>Invertido (opcional)</FieldLabel>
              <Input
                type="number"
                step="0.01"
                inputMode="decimal"
                placeholder="0,00"
                value={invested}
                onChange={(event) => setInvested(event.target.value)}
              />
            </Field>
          )}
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
