import { loadScriptsData, saveScriptsData } from './scriptsStore.ts'
import type { ScriptDefinition } from './scriptsStore.ts'
import { runScript } from './scriptRunner.ts'

const CHECK_INTERVAL_MS = 60_000

function todayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function isDue(script: ScriptDefinition, now: Date): boolean {
  if (!script.enabled) return false
  if (script.schedule.type !== 'daily') return false

  const [hours, minutes] = script.schedule.time.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return false

  const scheduledToday = new Date(now)
  scheduledToday.setHours(hours, minutes, 0, 0)
  if (now < scheduledToday) return false

  const lastRunDay = script.lastRunAt ? todayKey(new Date(script.lastRunAt)) : null
  return lastRunDay !== todayKey(now)
}

async function tick(): Promise<void> {
  const data = loadScriptsData()
  const now = new Date()
  let changed = false

  for (const script of data.scripts) {
    if (!isDue(script, now)) continue
    changed = true
    const result = await runScript(script)
    script.lastRunAt = new Date().toISOString()
    script.lastRunStatus = result.status
    script.lastRunMessage = result.message
  }

  if (changed) saveScriptsData(data)
}

export function startScheduler(): void {
  tick().catch((err) => console.error('Error en el planificador de scripts:', err))
  setInterval(() => {
    tick().catch((err) => console.error('Error en el planificador de scripts:', err))
  }, CHECK_INTERVAL_MS)
}
