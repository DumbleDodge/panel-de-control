import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import type { BudgetData, BudgetTransaction } from './budgetStore.ts'
import { isValidMonthKey, latestAmount, loadBudget, normalizeBalance, saveBudget, upsertHistoryPoint } from './budgetStore.ts'
import type { ProxmoxConfig, TautulliConfig } from './config.ts'
import { loadProxmoxConfig, loadTautulliConfig, saveProxmoxConfig, saveTautulliConfig } from './config.ts'
import { fetchFavicon } from './favicon.ts'
import type { Note, NoteCategory, Task } from './notesStore.ts'
import { isValidCategory, loadNotesData, saveNotesData } from './notesStore.ts'
import { searchProducts } from './cardmarketClient.ts'
import { proxmoxRequest } from './proxmoxClient.ts'
import { fetchProxmoxSummary } from './proxmoxSummary.ts'
import { startScheduler } from './scheduler.ts'
import { runScript } from './scriptRunner.ts'
import type { Destination, ScriptConfig, ScriptDefinition } from './scriptsStore.ts'
import { loadScriptsData, redactScript, saveScriptsData } from './scriptsStore.ts'
import { tautulliRequest } from './tautulliClient.ts'
import { fetchTautulliImage } from './tautulliImage.ts'
import { fetchTautulliSummary } from './tautulliSummary.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.API_PORT ?? 3000)

const app = express()
app.use(express.json())

function normalizeHost(host: string): string {
  return host.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')
}

function configResponse(config: ProxmoxConfig | null) {
  if (!config) return { configured: false as const }
  return {
    configured: true as const,
    host: config.host,
    port: config.port,
    tokenId: config.tokenId,
    verifySsl: config.verifySsl,
  }
}

app.get('/api/proxmox/config', (_req, res) => {
  res.json(configResponse(loadProxmoxConfig()))
})

app.put('/api/proxmox/config', (req, res) => {
  const body = req.body as Partial<ProxmoxConfig> & { keepSecret?: boolean }
  const existing = loadProxmoxConfig()

  if (!body.host || !body.port || !body.tokenId) {
    res.status(400).json({ error: 'Faltan campos obligatorios (host, port, tokenId).' })
    return
  }

  const tokenSecret = body.tokenSecret?.trim() ? body.tokenSecret.trim() : (existing?.tokenSecret ?? '')
  if (!tokenSecret) {
    res.status(400).json({ error: 'Falta el secreto del API token.' })
    return
  }

  const config: ProxmoxConfig = {
    host: normalizeHost(body.host),
    port: Number(body.port),
    tokenId: body.tokenId.trim(),
    tokenSecret,
    verifySsl: Boolean(body.verifySsl),
  }

  saveProxmoxConfig(config)
  res.json(configResponse(config))
})

app.post('/api/proxmox/test', async (req, res) => {
  const body = req.body as Partial<ProxmoxConfig>
  const existing = loadProxmoxConfig()
  const tokenSecret = body.tokenSecret?.trim() ? body.tokenSecret.trim() : (existing?.tokenSecret ?? '')

  if (!body.host || !body.port || !body.tokenId || !tokenSecret) {
    res.status(400).json({ ok: false, error: 'Faltan campos obligatorios.' })
    return
  }

  const config: ProxmoxConfig = {
    host: normalizeHost(body.host),
    port: Number(body.port),
    tokenId: body.tokenId.trim(),
    tokenSecret,
    verifySsl: Boolean(body.verifySsl),
  }

  try {
    await proxmoxRequest(config, '/version')
    res.json({ ok: true })
  } catch (err) {
    res.json({ ok: false, error: err instanceof Error ? err.message : 'Error desconocido' })
  }
})

app.get('/api/proxmox/summary', async (_req, res) => {
  const config = loadProxmoxConfig()
  if (!config) {
    res.status(400).json({ error: 'not_configured' })
    return
  }

  try {
    const summary = await fetchProxmoxSummary(config)
    res.json(summary)
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Error desconocido' })
  }
})

function tautulliConfigResponse(config: TautulliConfig | null) {
  if (!config) return { configured: false as const }
  return { configured: true as const, url: config.url }
}

app.get('/api/tautulli/config', (_req, res) => {
  res.json(tautulliConfigResponse(loadTautulliConfig()))
})

app.put('/api/tautulli/config', (req, res) => {
  const body = req.body as Partial<TautulliConfig> & { keepSecret?: boolean }
  const existing = loadTautulliConfig()

  if (!body.url?.trim()) {
    res.status(400).json({ error: 'Falta la URL de Tautulli.' })
    return
  }

  const apiKey = body.apiKey?.trim() ? body.apiKey.trim() : (existing?.apiKey ?? '')
  if (!apiKey) {
    res.status(400).json({ error: 'Falta la API key de Tautulli.' })
    return
  }

  const config: TautulliConfig = { url: body.url.trim().replace(/\/+$/, ''), apiKey }
  saveTautulliConfig(config)
  res.json(tautulliConfigResponse(config))
})

app.post('/api/tautulli/test', async (req, res) => {
  const body = req.body as Partial<TautulliConfig>
  const existing = loadTautulliConfig()
  const apiKey = body.apiKey?.trim() ? body.apiKey.trim() : (existing?.apiKey ?? '')

  if (!body.url?.trim() || !apiKey) {
    res.json({ ok: false, error: 'Faltan campos obligatorios.' })
    return
  }

  const config: TautulliConfig = { url: body.url.trim().replace(/\/+$/, ''), apiKey }

  try {
    await tautulliRequest(config, 'get_server_friendly_name')
    res.json({ ok: true })
  } catch (err) {
    res.json({ ok: false, error: err instanceof Error ? err.message : 'Error desconocido' })
  }
})

app.get('/api/tautulli/summary', async (req, res) => {
  const config = loadTautulliConfig()
  if (!config) {
    res.status(400).json({ error: 'not_configured' })
    return
  }

  const days = Number(req.query.days ?? 30) || 30

  try {
    const summary = await fetchTautulliSummary(config, days)
    res.json(summary)
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Error desconocido' })
  }
})

app.get('/api/tautulli/image', async (req, res) => {
  const config = loadTautulliConfig()
  const imgPath = typeof req.query.path === 'string' ? req.query.path : undefined
  if (!config || !imgPath) {
    res.status(404).end()
    return
  }

  const image = await fetchTautulliImage(config, imgPath)
  if (!image) {
    res.status(404).end()
    return
  }

  res.setHeader('Content-Type', image.contentType)
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.send(image.body)
})

app.get('/api/favicon', async (req, res) => {
  const target = typeof req.query.url === 'string' ? req.query.url : undefined
  if (!target) {
    res.status(400).end()
    return
  }

  const icon = await fetchFavicon(target)
  if (!icon) {
    res.status(404).end()
    return
  }

  res.setHeader('Content-Type', icon.contentType)
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.send(icon.body)
})

app.get('/api/notes', (_req, res) => {
  res.json(loadNotesData())
})

app.post('/api/notes/notes', (req, res) => {
  const body = req.body as { title?: string; body?: string; category?: NoteCategory }
  if (!body.title?.trim()) {
    res.status(400).json({ error: 'Falta el título de la nota.' })
    return
  }
  if (!isValidCategory(body.category)) {
    res.status(400).json({ error: 'Categoría inválida.' })
    return
  }

  const data = loadNotesData()
  const now = new Date().toISOString()
  const note: Note = {
    id: crypto.randomUUID(),
    title: body.title.trim(),
    body: body.body?.trim() ?? '',
    category: body.category,
    pinned: false,
    createdAt: now,
    updatedAt: now,
  }
  data.notes.unshift(note)
  saveNotesData(data)
  res.json(note)
})

app.put('/api/notes/notes/:id', (req, res) => {
  const { id } = req.params
  const body = req.body as { title?: string; body?: string; category?: NoteCategory; pinned?: boolean }
  const data = loadNotesData()
  const index = data.notes.findIndex((note) => note.id === id)
  if (index === -1) {
    res.status(404).json({ error: 'No encontrado.' })
    return
  }

  const current = data.notes[index]
  data.notes[index] = {
    ...current,
    title: body.title?.trim() || current.title,
    body: typeof body.body === 'string' ? body.body.trim() : current.body,
    category: isValidCategory(body.category) ? body.category : current.category,
    pinned: typeof body.pinned === 'boolean' ? body.pinned : current.pinned,
    updatedAt: new Date().toISOString(),
  }
  saveNotesData(data)
  res.json(data.notes[index])
})

app.delete('/api/notes/notes/:id', (req, res) => {
  const { id } = req.params
  const data = loadNotesData()
  data.notes = data.notes.filter((note) => note.id !== id)
  saveNotesData(data)
  res.status(204).end()
})

app.post('/api/notes/tasks', (req, res) => {
  const body = req.body as { text?: string; category?: NoteCategory; dueDate?: string }
  if (!body.text?.trim()) {
    res.status(400).json({ error: 'Falta el texto de la tarea.' })
    return
  }
  if (!isValidCategory(body.category)) {
    res.status(400).json({ error: 'Categoría inválida.' })
    return
  }

  const data = loadNotesData()
  const task: Task = {
    id: crypto.randomUUID(),
    text: body.text.trim(),
    done: false,
    category: body.category,
    dueDate: body.dueDate?.trim() || undefined,
    createdAt: new Date().toISOString(),
  }
  data.tasks.push(task)
  saveNotesData(data)
  res.json(task)
})

app.put('/api/notes/tasks/:id', (req, res) => {
  const { id } = req.params
  const body = req.body as { text?: string; category?: NoteCategory; dueDate?: string | null; done?: boolean }
  const data = loadNotesData()
  const index = data.tasks.findIndex((task) => task.id === id)
  if (index === -1) {
    res.status(404).json({ error: 'No encontrado.' })
    return
  }

  const current = data.tasks[index]
  data.tasks[index] = {
    ...current,
    text: body.text?.trim() || current.text,
    category: isValidCategory(body.category) ? body.category : current.category,
    dueDate: body.dueDate === null ? undefined : (body.dueDate?.trim() ?? current.dueDate),
    done: typeof body.done === 'boolean' ? body.done : current.done,
  }
  saveNotesData(data)
  res.json(data.tasks[index])
})

app.delete('/api/notes/tasks/:id', (req, res) => {
  const { id } = req.params
  const data = loadNotesData()
  data.tasks = data.tasks.filter((task) => task.id !== id)
  saveNotesData(data)
  res.status(204).end()
})

function findScript(id: string) {
  const data = loadScriptsData()
  const index = data.scripts.findIndex((script) => script.id === id)
  return { data, index }
}

app.post('/api/cardmarket/search', async (req, res) => {
  const body = req.body as { apiKey?: string; scriptId?: string; query?: string; game?: string }
  if (!body.query?.trim()) {
    res.status(400).json({ error: 'Falta el texto de búsqueda.' })
    return
  }

  let apiKey = body.apiKey?.trim()
  if (!apiKey && body.scriptId) {
    const data = loadScriptsData()
    const script = data.scripts.find((item) => item.id === body.scriptId)
    apiKey = script?.config.credentials.apiKey
  }
  if (!apiKey) {
    res.status(400).json({ error: 'Falta la API key de cardmarketapi.com.' })
    return
  }

  try {
    const results = await searchProducts(apiKey, body.query.trim(), body.game?.trim() || undefined)
    res.json({ results })
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Error desconocido' })
  }
})

app.get('/api/scripts', (_req, res) => {
  const data = loadScriptsData()
  res.json({ scripts: data.scripts.map(redactScript) })
})

app.post('/api/scripts', (req, res) => {
  const body = req.body as {
    name?: string
    schedule?: { type?: string; time?: string }
    destination?: { type?: string; botToken?: string; chatId?: string }
    config?: {
      type?: string
      credentials?: { apiKey?: string }
      products?: { name?: string; productId?: string }[]
    }
  }

  if (!body.name?.trim()) {
    res.status(400).json({ error: 'Falta el nombre del script.' })
    return
  }
  if (body.schedule?.type !== 'daily' || !/^\d{2}:\d{2}$/.test(body.schedule.time ?? '')) {
    res.status(400).json({ error: 'Falta la hora de ejecución diaria (HH:MM).' })
    return
  }
  if (body.destination?.type !== 'telegram' || !body.destination.botToken?.trim() || !body.destination.chatId?.trim()) {
    res.status(400).json({ error: 'Faltan el token del bot y el chat ID de Telegram.' })
    return
  }
  if (body.config?.type !== 'cardmarket-price-check' || !body.config.credentials?.apiKey?.trim()) {
    res.status(400).json({ error: 'Falta la API key de cardmarketapi.com.' })
    return
  }
  const products = (body.config.products ?? []).filter((product) => product.name?.trim() && product.productId?.trim())
  if (products.length === 0) {
    res.status(400).json({ error: 'Añade al menos un producto de Cardmarket.' })
    return
  }

  const destination: Destination = {
    type: 'telegram',
    botToken: body.destination.botToken.trim(),
    chatId: body.destination.chatId.trim(),
  }
  const config: ScriptConfig = {
    type: 'cardmarket-price-check',
    credentials: { apiKey: body.config.credentials.apiKey.trim() },
    products: products.map((product) => ({
      id: crypto.randomUUID(),
      name: product.name!.trim(),
      productId: product.productId!.trim(),
    })),
  }

  const script: ScriptDefinition = {
    id: crypto.randomUUID(),
    name: body.name.trim(),
    enabled: true,
    schedule: { type: 'daily', time: body.schedule.time! },
    destination,
    config,
    createdAt: new Date().toISOString(),
  }

  const data = loadScriptsData()
  data.scripts.push(script)
  saveScriptsData(data)
  res.json(redactScript(script))
})

app.put('/api/scripts/:id', (req, res) => {
  const { id } = req.params
  const { data, index } = findScript(id)
  if (index === -1) {
    res.status(404).json({ error: 'No encontrado.' })
    return
  }
  const current = data.scripts[index]

  const body = req.body as {
    name?: string
    enabled?: boolean
    schedule?: { type?: string; time?: string }
    destination?: { botToken?: string; chatId?: string }
    config?: {
      credentials?: { apiKey?: string }
      products?: { name?: string; productId?: string }[]
    }
  }

  const products = body.config?.products
    ?.filter((product) => product.name?.trim() && product.productId?.trim())
    .map((product) => ({ id: crypto.randomUUID(), name: product.name!.trim(), productId: product.productId!.trim() }))

  data.scripts[index] = {
    ...current,
    name: body.name?.trim() || current.name,
    enabled: typeof body.enabled === 'boolean' ? body.enabled : current.enabled,
    schedule:
      body.schedule?.type === 'daily' && /^\d{2}:\d{2}$/.test(body.schedule.time ?? '')
        ? { type: 'daily', time: body.schedule.time! }
        : current.schedule,
    destination: {
      ...current.destination,
      botToken: body.destination?.botToken?.trim() || current.destination.botToken,
      chatId: body.destination?.chatId?.trim() || current.destination.chatId,
    },
    config: {
      ...current.config,
      credentials: {
        apiKey: body.config?.credentials?.apiKey?.trim() || current.config.credentials.apiKey,
      },
      products: products && products.length > 0 ? products : current.config.products,
    },
  }

  saveScriptsData(data)
  res.json(redactScript(data.scripts[index]))
})

app.delete('/api/scripts/:id', (req, res) => {
  const { id } = req.params
  const data = loadScriptsData()
  data.scripts = data.scripts.filter((script) => script.id !== id)
  saveScriptsData(data)
  res.status(204).end()
})

app.post('/api/scripts/:id/run', async (req, res) => {
  const { id } = req.params
  const { data, index } = findScript(id)
  if (index === -1) {
    res.status(404).json({ error: 'No encontrado.' })
    return
  }

  const result = await runScript(data.scripts[index])
  data.scripts[index].lastRunAt = new Date().toISOString()
  data.scripts[index].lastRunStatus = result.status
  data.scripts[index].lastRunMessage = result.message
  saveScriptsData(data)
  res.json({ ok: result.status === 'ok', message: result.message })
})

app.get('/api/budget', (_req, res) => {
  res.json(loadBudget())
})

app.post('/api/budget/import', (req, res) => {
  const body = req.body as Partial<BudgetData>
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'JSON de importación no válido.' })
    return
  }

  const data: BudgetData = {
    savings: Array.isArray(body.savings) ? body.savings.map(normalizeBalance) : [],
    investments: Array.isArray(body.investments) ? body.investments.map(normalizeBalance) : [],
    transactions: Array.isArray(body.transactions) ? body.transactions : [],
    monthlyIncomes: body.monthlyIncomes && typeof body.monthlyIncomes === 'object' ? body.monthlyIncomes : {},
    monthlyMealCards: body.monthlyMealCards && typeof body.monthlyMealCards === 'object' ? body.monthlyMealCards : {},
  }

  saveBudget(data)
  res.json(data)
})

app.post('/api/budget/balances', (req, res) => {
  const body = req.body as {
    type?: 'savings' | 'investments'
    name?: string
    amount?: number
    invested?: number
    owner?: 'personal' | 'joint'
    month?: string
  }
  if (body.type !== 'savings' && body.type !== 'investments') {
    res.status(400).json({ error: 'Tipo inválido.' })
    return
  }
  if (!body.name?.trim() || typeof body.amount !== 'number' || Number.isNaN(body.amount)) {
    res.status(400).json({ error: 'Faltan campos obligatorios (nombre, importe).' })
    return
  }

  const month = isValidMonthKey(body.month) ? body.month : undefined
  const data = loadBudget()
  const item = {
    id: crypto.randomUUID(),
    name: body.name.trim(),
    amount: body.amount,
    invested: typeof body.invested === 'number' && !Number.isNaN(body.invested) ? body.invested : undefined,
    owner: body.owner === 'joint' ? ('joint' as const) : body.owner === 'personal' ? ('personal' as const) : undefined,
    history: upsertHistoryPoint([], body.amount, month),
  }
  data[body.type].push(item)
  saveBudget(data)
  res.json(item)
})

app.put('/api/budget/balances/:id', (req, res) => {
  const { id } = req.params
  const body = req.body as {
    name?: string
    amount?: number
    invested?: number
    owner?: 'personal' | 'joint'
    month?: string
  }
  const data = loadBudget()
  const month = isValidMonthKey(body.month) ? body.month : undefined

  for (const key of ['savings', 'investments'] as const) {
    const index = data[key].findIndex((item) => item.id === id)
    if (index === -1) continue
    const current = data[key][index]
    const hasAmount = typeof body.amount === 'number' && !Number.isNaN(body.amount)
    const nextHistory = hasAmount ? upsertHistoryPoint(current.history, body.amount as number, month) : current.history
    data[key][index] = {
      ...current,
      name: body.name?.trim() || current.name,
      amount: hasAmount ? latestAmount(nextHistory, current.amount) : current.amount,
      invested: typeof body.invested === 'number' && !Number.isNaN(body.invested) ? body.invested : current.invested,
      owner: body.owner === 'joint' || body.owner === 'personal' ? body.owner : current.owner,
      history: nextHistory,
    }
    saveBudget(data)
    res.json(data[key][index])
    return
  }

  res.status(404).json({ error: 'No encontrado.' })
})

app.delete('/api/budget/balances/:id', (req, res) => {
  const { id } = req.params
  const data = loadBudget()
  data.savings = data.savings.filter((item) => item.id !== id)
  data.investments = data.investments.filter((item) => item.id !== id)
  saveBudget(data)
  res.status(204).end()
})

app.post('/api/budget/transactions', (req, res) => {
  const body = req.body as Partial<BudgetTransaction>
  if (
    (body.type !== 'income' && body.type !== 'expense') ||
    !body.date ||
    !body.category?.trim() ||
    typeof body.amount !== 'number' ||
    Number.isNaN(body.amount)
  ) {
    res.status(400).json({ error: 'Faltan campos obligatorios (tipo, fecha, categoría, importe).' })
    return
  }

  const data = loadBudget()
  const item: BudgetTransaction = {
    id: crypto.randomUUID(),
    type: body.type,
    date: body.date,
    category: body.category.trim(),
    description: body.description?.trim() || undefined,
    amount: body.amount,
  }
  data.transactions.push(item)
  saveBudget(data)
  res.json(item)
})

app.put('/api/budget/transactions/:id', (req, res) => {
  const { id } = req.params
  const body = req.body as Partial<BudgetTransaction>
  const data = loadBudget()
  const index = data.transactions.findIndex((transaction) => transaction.id === id)
  if (index === -1) {
    res.status(404).json({ error: 'No encontrado.' })
    return
  }

  const current = data.transactions[index]
  data.transactions[index] = {
    ...current,
    type: body.type === 'income' || body.type === 'expense' ? body.type : current.type,
    date: body.date || current.date,
    category: body.category?.trim() || current.category,
    description: body.description?.trim() || undefined,
    amount: typeof body.amount === 'number' && !Number.isNaN(body.amount) ? body.amount : current.amount,
  }
  saveBudget(data)
  res.json(data.transactions[index])
})

app.delete('/api/budget/transactions/:id', (req, res) => {
  const { id } = req.params
  const data = loadBudget()
  data.transactions = data.transactions.filter((transaction) => transaction.id !== id)
  saveBudget(data)
  res.status(204).end()
})

app.put('/api/budget/monthly-income', (req, res) => {
  const body = req.body as { month?: string; amount?: number }
  if (!body.month || !/^\d{4}-\d{2}$/.test(body.month) || typeof body.amount !== 'number' || Number.isNaN(body.amount)) {
    res.status(400).json({ error: 'Faltan campos obligatorios (mes, importe).' })
    return
  }

  const data = loadBudget()
  if (body.amount <= 0) {
    delete data.monthlyIncomes[body.month]
  } else {
    data.monthlyIncomes[body.month] = body.amount
  }
  saveBudget(data)
  res.json({ month: body.month, amount: data.monthlyIncomes[body.month] ?? 0 })
})

app.put('/api/budget/monthly-meal-card', (req, res) => {
  const body = req.body as { month?: string; amount?: number }
  if (!body.month || !/^\d{4}-\d{2}$/.test(body.month) || typeof body.amount !== 'number' || Number.isNaN(body.amount)) {
    res.status(400).json({ error: 'Faltan campos obligatorios (mes, importe).' })
    return
  }

  const data = loadBudget()
  if (body.amount <= 0) {
    delete data.monthlyMealCards[body.month]
  } else {
    data.monthlyMealCards[body.month] = body.amount
  }
  saveBudget(data)
  res.json({ month: body.month, amount: data.monthlyMealCards[body.month] ?? 0 })
})

if (process.env.NODE_ENV === 'production') {
  const distDir = path.join(__dirname, '../dist')
  app.use(express.static(distDir))
  app.get(/(.*)/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Panel backend escuchando en http://localhost:${PORT}`)
  startScheduler()
})
