import { CircleCheck, CircleX } from '@appica/icons-react'
import { Button } from '@appica/ui-react/button'
import { Field, FieldDescription, FieldLabel } from '@appica/ui-react/field'
import { Input } from '@appica/ui-react/input'
import { useEffect, useState } from 'react'
import { getTautulliConfig, saveTautulliConfig, testTautulliConnection } from '../lib/tautulliApi'
import type { TautulliConnectionInput } from '../types/tautulli'

const EMPTY_FORM: TautulliConnectionInput = { url: '', apiKey: '' }

type ActionResult = { status: 'idle' } | { status: 'busy' } | { status: 'ok'; message?: string } | { status: 'error'; message: string }

export function TautulliSettings() {
  const [form, setForm] = useState<TautulliConnectionInput>(EMPTY_FORM)
  const [hasKeySaved, setHasKeySaved] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [testResult, setTestResult] = useState<ActionResult>({ status: 'idle' })
  const [saveResult, setSaveResult] = useState<ActionResult>({ status: 'idle' })

  useEffect(() => {
    getTautulliConfig()
      .then((config) => {
        if (config.configured) {
          setForm({ url: config.url ?? '', apiKey: '' })
          setHasKeySaved(true)
        }
      })
      .catch((err) => {
        setSaveResult({
          status: 'error',
          message: `No se ha podido leer la configuración guardada: ${err instanceof Error ? err.message : 'Error desconocido'}`,
        })
      })
      .finally(() => setLoaded(true))
  }, [])

  const missingFieldsMessage = (): string | null => {
    if (!form.url.trim()) return 'Falta la URL de Tautulli.'
    if (!form.apiKey.trim() && !hasKeySaved) return 'Falta la API key de Tautulli.'
    return null
  }

  const handleTest = async () => {
    const missing = missingFieldsMessage()
    if (missing) {
      setTestResult({ status: 'error', message: missing })
      return
    }
    setTestResult({ status: 'busy' })
    try {
      const result = await testTautulliConnection(form)
      setTestResult(result.ok ? { status: 'ok' } : { status: 'error', message: result.error ?? 'Error desconocido' })
    } catch (err) {
      setTestResult({ status: 'error', message: err instanceof Error ? err.message : 'Error desconocido' })
    }
  }

  const handleSave = async () => {
    const missing = missingFieldsMessage()
    if (missing) {
      setSaveResult({ status: 'error', message: missing })
      return
    }
    setSaveResult({ status: 'busy' })
    try {
      await saveTautulliConfig(form)
      setHasKeySaved(true)
      setForm((prev) => ({ ...prev, apiKey: '' }))
      setSaveResult({ status: 'ok', message: 'Guardado' })
      setTimeout(() => setSaveResult((current) => (current.status === 'ok' ? { status: 'idle' } : current)), 2500)
    } catch (err) {
      setSaveResult({ status: 'error', message: err instanceof Error ? err.message : 'Error desconocido' })
    }
  }

  if (!loaded) return null

  return (
    <div className="border-border flex flex-col gap-4 rounded-lg border p-4">
      <div>
        <h2 className="text-foreground-strong text-sm font-semibold">Tautulli</h2>
        <p className="text-foreground-muted mt-1 text-sm">
          Conecta tu instancia de Tautulli para ver estadísticas de Plex en la pestaña Plex. La API key está en
          Tautulli → Settings → Web Interface → API Key.
        </p>
      </div>

      <Field>
        <FieldLabel>URL</FieldLabel>
        <Input
          placeholder="http://192.168.1.10:8181"
          value={form.url}
          onChange={(event) => setForm((prev) => ({ ...prev, url: event.target.value }))}
        />
        <FieldDescription>Incluye http(s):// y el puerto. Sin barra final.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>API key</FieldLabel>
        <Input
          type="password"
          placeholder={hasKeySaved ? '••••••••  (guardada, déjala en blanco para no cambiarla)' : 'xxxxxxxxxxxxxxxx'}
          value={form.apiKey}
          onChange={(event) => setForm((prev) => ({ ...prev, apiKey: event.target.value }))}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={handleTest} disabled={testResult.status === 'busy'}>
          {testResult.status === 'busy' ? 'Probando…' : 'Probar conexión'}
        </Button>
        <Button onClick={handleSave} disabled={saveResult.status === 'busy'}>
          {saveResult.status === 'busy' ? 'Guardando…' : 'Guardar'}
        </Button>

        {testResult.status === 'ok' && (
          <span className="text-success flex items-center gap-1.5 text-sm">
            <CircleCheck className="size-4" /> Conexión correcta
          </span>
        )}
        {testResult.status === 'error' && (
          <span className="text-error flex items-center gap-1.5 text-sm">
            <CircleX className="size-4" /> {testResult.message}
          </span>
        )}
        {saveResult.status === 'ok' && (
          <span className="text-success flex items-center gap-1.5 text-sm">
            <CircleCheck className="size-4" /> {saveResult.message}
          </span>
        )}
        {saveResult.status === 'error' && (
          <span className="text-error flex items-center gap-1.5 text-sm">
            <CircleX className="size-4" /> {saveResult.message}
          </span>
        )}
      </div>
    </div>
  )
}
