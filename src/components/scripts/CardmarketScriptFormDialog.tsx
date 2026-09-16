import { Plus, Trash } from '@appica/icons-react'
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
import { Field, FieldDescription, FieldLabel } from '@appica/ui-react/field'
import { Input } from '@appica/ui-react/input'
import { useEffect, useState } from 'react'
import type { CardmarketProductInput, CreateScriptInput, ScriptSummary, UpdateScriptInput } from '../../types/scripts'

interface CardmarketScriptFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValue: ScriptSummary | null
  onCreate: (input: CreateScriptInput) => void
  onUpdate: (id: string, input: UpdateScriptInput) => void
}

const EMPTY_PRODUCT: CardmarketProductInput = { name: '', productId: '' }

export function CardmarketScriptFormDialog({
  open,
  onOpenChange,
  initialValue,
  onCreate,
  onUpdate,
}: CardmarketScriptFormDialogProps) {
  const [name, setName] = useState('')
  const [time, setTime] = useState('09:00')
  const [botToken, setBotToken] = useState('')
  const [chatId, setChatId] = useState('')
  const [appToken, setAppToken] = useState('')
  const [appSecret, setAppSecret] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [accessTokenSecret, setAccessTokenSecret] = useState('')
  const [products, setProducts] = useState<CardmarketProductInput[]>([{ ...EMPTY_PRODUCT }])

  useEffect(() => {
    if (!open) return
    setName(initialValue?.name ?? '')
    setTime(initialValue?.schedule.time ?? '09:00')
    setChatId(initialValue?.destination.chatId ?? '')
    setBotToken('')
    setAppToken('')
    setAppSecret('')
    setAccessToken('')
    setAccessTokenSecret('')
    setProducts(
      initialValue && initialValue.config.products.length > 0
        ? initialValue.config.products.map((product) => ({ name: product.name, productId: product.productId }))
        : [{ ...EMPTY_PRODUCT }],
    )
  }, [open, initialValue])

  const hasBotToken = initialValue?.destination.hasBotToken ?? false
  const hasCredentials = initialValue?.config.hasCredentials ?? false

  const validProducts = products.filter((product) => product.name.trim() && product.productId.trim())
  const isValid =
    name.trim().length > 0 &&
    /^\d{2}:\d{2}$/.test(time) &&
    chatId.trim().length > 0 &&
    (botToken.trim().length > 0 || hasBotToken) &&
    (appToken.trim().length > 0 || hasCredentials) &&
    (appSecret.trim().length > 0 || hasCredentials) &&
    (accessToken.trim().length > 0 || hasCredentials) &&
    (accessTokenSecret.trim().length > 0 || hasCredentials) &&
    validProducts.length > 0

  const updateProduct = (index: number, patch: Partial<CardmarketProductInput>) => {
    setProducts((prev) => prev.map((product, i) => (i === index ? { ...product, ...patch } : product)))
  }

  const removeProduct = (index: number) => {
    setProducts((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    if (!isValid) return

    if (initialValue) {
      const patch: UpdateScriptInput = {
        name: name.trim(),
        schedule: { type: 'daily', time },
        destination: { botToken: botToken.trim() || undefined, chatId: chatId.trim() },
        config: {
          credentials: {
            appToken: appToken.trim() || undefined,
            appSecret: appSecret.trim() || undefined,
            accessToken: accessToken.trim() || undefined,
            accessTokenSecret: accessTokenSecret.trim() || undefined,
          },
          products: validProducts,
        },
      }
      onUpdate(initialValue.id, patch)
    } else {
      const input: CreateScriptInput = {
        name: name.trim(),
        schedule: { type: 'daily', time },
        destination: { type: 'telegram', botToken: botToken.trim(), chatId: chatId.trim() },
        config: {
          type: 'cardmarket-price-check',
          credentials: {
            appToken: appToken.trim(),
            appSecret: appSecret.trim(),
            accessToken: accessToken.trim(),
            accessTokenSecret: accessTokenSecret.trim(),
          },
          products: validProducts,
        },
      }
      onCreate(input)
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{initialValue ? 'Editar script' : 'Nuevo script: precios de Cardmarket'}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex max-h-[70vh] flex-col gap-5 overflow-y-auto">
          <Field className="w-full">
            <FieldLabel>Nombre</FieldLabel>
            <Input placeholder="p. ej. Precios cartas Pokémon" value={name} onChange={(event) => setName(event.target.value)} />
          </Field>

          <Field className="w-full">
            <FieldLabel>Hora de ejecución (diaria)</FieldLabel>
            <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} className="w-32" />
          </Field>

          <div className="border-border flex flex-col gap-3 rounded-lg border p-3">
            <p className="text-foreground-strong text-sm font-semibold">Destino: Telegram</p>
            <Field className="w-full">
              <FieldLabel>Bot token</FieldLabel>
              <Input
                type="password"
                placeholder={hasBotToken ? '••••••••  (guardado, déjalo en blanco para no cambiarlo)' : '123456:ABC-DEF...'}
                value={botToken}
                onChange={(event) => setBotToken(event.target.value)}
              />
              <FieldDescription>El que te da @BotFather al crear el bot.</FieldDescription>
            </Field>
            <Field className="w-full">
              <FieldLabel>Chat ID</FieldLabel>
              <Input placeholder="123456789" value={chatId} onChange={(event) => setChatId(event.target.value)} />
            </Field>
          </div>

          <div className="border-border flex flex-col gap-3 rounded-lg border p-3">
            <p className="text-foreground-strong text-sm font-semibold">Credenciales API de Cardmarket</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field className="w-full">
                <FieldLabel>App Token</FieldLabel>
                <Input
                  type="password"
                  placeholder={hasCredentials ? '••••••••' : ''}
                  value={appToken}
                  onChange={(event) => setAppToken(event.target.value)}
                />
              </Field>
              <Field className="w-full">
                <FieldLabel>App Secret</FieldLabel>
                <Input
                  type="password"
                  placeholder={hasCredentials ? '••••••••' : ''}
                  value={appSecret}
                  onChange={(event) => setAppSecret(event.target.value)}
                />
              </Field>
              <Field className="w-full">
                <FieldLabel>Access Token</FieldLabel>
                <Input
                  type="password"
                  placeholder={hasCredentials ? '••••••••' : ''}
                  value={accessToken}
                  onChange={(event) => setAccessToken(event.target.value)}
                />
              </Field>
              <Field className="w-full">
                <FieldLabel>Access Token Secret</FieldLabel>
                <Input
                  type="password"
                  placeholder={hasCredentials ? '••••••••' : ''}
                  value={accessTokenSecret}
                  onChange={(event) => setAccessTokenSecret(event.target.value)}
                />
              </Field>
            </div>
            {hasCredentials && (
              <p className="text-foreground-muted mt-1.5 text-sm">Guardadas. Deja los campos en blanco para no cambiarlas.</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-foreground-strong text-sm font-semibold">Productos a vigilar</p>
              <Button variant="ghost" size="sm" onClick={() => setProducts((prev) => [...prev, { ...EMPTY_PRODUCT }])}>
                <Plus data-icon="start" />
                Añadir producto
              </Button>
            </div>
            {products.map((product, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  placeholder="Nombre (p. ej. Carta X)"
                  value={product.name}
                  onChange={(event) => updateProduct(index, { name: event.target.value })}
                  className="flex-1"
                />
                <Input
                  placeholder="ID producto Cardmarket"
                  value={product.productId}
                  onChange={(event) => updateProduct(index, { productId: event.target.value })}
                  className="w-40"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Quitar producto"
                  onClick={() => removeProduct(index)}
                  disabled={products.length === 1}
                >
                  <Trash />
                </Button>
              </div>
            ))}
            <p className="text-foreground-muted mt-1.5 text-sm">
              El ID de producto es el número que aparece en la URL de Cardmarket (p. ej. .../Products/Singles/.../123456).
            </p>
          </div>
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
