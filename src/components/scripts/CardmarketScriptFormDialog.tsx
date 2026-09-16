import { CircleX, Plus, Search, Trash } from '@appica/icons-react'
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@appica/ui-react/select'
import { useEffect, useState } from 'react'
import { searchCardmarketProducts } from '../../lib/scriptsApi'
import type {
  CardmarketProductInput,
  CardmarketSearchResult,
  CreateScriptInput,
  ScriptSummary,
  UpdateScriptInput,
} from '../../types/scripts'

const GAME_OPTIONS = [
  { value: 'all', label: 'Todos los juegos' },
  { value: 'magic', label: 'Magic' },
  { value: 'pokemon', label: 'Pokémon' },
  { value: 'one-piece', label: 'One Piece' },
  { value: 'yugioh', label: 'Yu-Gi-Oh!' },
  { value: 'lorcana', label: 'Lorcana' },
]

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
  const [apiKey, setApiKey] = useState('')
  const [products, setProducts] = useState<CardmarketProductInput[]>([{ ...EMPTY_PRODUCT }])

  const [searchQuery, setSearchQuery] = useState('')
  const [searchGame, setSearchGame] = useState('all')
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [searchResults, setSearchResults] = useState<CardmarketSearchResult[] | null>(null)

  useEffect(() => {
    if (!open) return
    setName(initialValue?.name ?? '')
    setTime(initialValue?.schedule.time ?? '09:00')
    setChatId(initialValue?.destination.chatId ?? '')
    setBotToken('')
    setApiKey('')
    setProducts(
      initialValue && initialValue.config.products.length > 0
        ? initialValue.config.products.map((product) => ({ name: product.name, productId: product.productId }))
        : [{ ...EMPTY_PRODUCT }],
    )
    setSearchQuery('')
    setSearchResults(null)
    setSearchError(null)
  }, [open, initialValue])

  const hasBotToken = initialValue?.destination.hasBotToken ?? false
  const hasCredentials = initialValue?.config.hasCredentials ?? false

  const validProducts = products.filter((product) => product.name.trim() && product.productId.trim())
  const isValid =
    name.trim().length > 0 &&
    /^\d{2}:\d{2}$/.test(time) &&
    chatId.trim().length > 0 &&
    (botToken.trim().length > 0 || hasBotToken) &&
    (apiKey.trim().length > 0 || hasCredentials) &&
    validProducts.length > 0

  const updateProduct = (index: number, patch: Partial<CardmarketProductInput>) => {
    setProducts((prev) => prev.map((product, i) => (i === index ? { ...product, ...patch } : product)))
  }

  const removeProduct = (index: number) => {
    setProducts((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    if (!apiKey.trim() && !hasCredentials) {
      setSearchError('Escribe primero la API key de arriba (hace falta para buscar).')
      return
    }
    setSearching(true)
    setSearchError(null)
    try {
      const { results } = await searchCardmarketProducts({
        query: searchQuery.trim(),
        game: searchGame === 'all' ? undefined : searchGame,
        apiKey: apiKey.trim() || undefined,
        scriptId: apiKey.trim() ? undefined : initialValue?.id,
      })
      setSearchResults(results)
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Error desconocido')
      setSearchResults(null)
    } finally {
      setSearching(false)
    }
  }

  const addProductFromResult = (result: CardmarketSearchResult) => {
    const entry: CardmarketProductInput = { name: result.name, productId: result.id }
    setProducts((prev) => {
      const emptyIndex = prev.findIndex((product) => !product.name.trim() && !product.productId.trim())
      if (emptyIndex !== -1) return prev.map((product, i) => (i === emptyIndex ? entry : product))
      return [...prev, entry]
    })
    setSearchResults(null)
    setSearchQuery('')
  }

  const handleSubmit = () => {
    if (!isValid) return

    if (initialValue) {
      const patch: UpdateScriptInput = {
        name: name.trim(),
        schedule: { type: 'daily', time },
        destination: { botToken: botToken.trim() || undefined, chatId: chatId.trim() },
        config: {
          credentials: { apiKey: apiKey.trim() || undefined },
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
          credentials: { apiKey: apiKey.trim() },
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
            <p className="text-foreground-strong text-sm font-semibold">Fuente: cardmarketapi.com</p>
            <Field className="w-full">
              <FieldLabel>API key</FieldLabel>
              <Input
                type="password"
                placeholder={hasCredentials ? '••••••••  (guardada, déjala en blanco para no cambiarla)' : 'tu API key'}
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
              />
              <FieldDescription>La consigues gratis en el dashboard de cardmarketapi.com.</FieldDescription>
            </Field>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-foreground-strong text-sm font-semibold">Productos a vigilar</p>
              <Button variant="ghost" size="sm" onClick={() => setProducts((prev) => [...prev, { ...EMPTY_PRODUCT }])}>
                <Plus data-icon="start" />
                Añadir producto
              </Button>
            </div>

            <div className="bg-background-muted/40 flex flex-col gap-2 rounded-md p-2">
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  placeholder="Buscar producto por nombre..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && handleSearch()}
                  className="min-w-[160px] flex-1"
                />
                <Select value={searchGame} onValueChange={(value) => setSearchGame(value as string)}>
                  <SelectTrigger className="w-40">
                    <SelectValue>
                      {(value: string) => GAME_OPTIONS.find((option) => option.value === value)?.label ?? 'Todos los juegos'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {GAME_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" onClick={handleSearch} disabled={searching || !searchQuery.trim()}>
                  <Search data-icon="start" />
                  {searching ? 'Buscando…' : 'Buscar'}
                </Button>
              </div>

              {searchError && (
                <p className="text-error flex items-center gap-1.5 text-xs">
                  <CircleX className="size-3.5" />
                  {searchError}
                </p>
              )}

              {searchResults && (
                <ul className="border-border divide-border max-h-48 divide-y overflow-y-auto rounded-md border">
                  {searchResults.length === 0 ? (
                    <li className="text-foreground-muted p-2 text-xs">Sin resultados.</li>
                  ) : (
                    searchResults.map((result) => (
                      <li key={result.id}>
                        <button
                          type="button"
                          onClick={() => addProductFromResult(result)}
                          className="hover:bg-background-muted flex w-full flex-col items-start gap-0.5 p-2 text-left"
                        >
                          <span className="text-foreground-strong text-sm font-medium">{result.name}</span>
                          <span className="text-foreground-muted text-xs">
                            {[result.expansion, result.code, `id ${result.id}`].filter(Boolean).join(' · ')}
                          </span>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              )}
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
              El ID de producto es el número que aparece en la URL de Cardmarket, en el parámetro ?idProduct= (o al final de la URL).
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
