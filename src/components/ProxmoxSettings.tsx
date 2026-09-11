import { CircleCheck, CircleX } from '@appica/icons-react'
import { Button } from '@appica/ui-react/button'
import { Field, FieldDescription, FieldLabel } from '@appica/ui-react/field'
import { Input } from '@appica/ui-react/input'
import { Switch } from '@appica/ui-react/switch'
import { useEffect, useState } from 'react'
import { getProxmoxConfig, saveProxmoxConfig, testProxmoxConnection } from '../lib/proxmoxApi'
import type { ProxmoxConnectionInput } from '../types/proxmox'

const EMPTY_FORM: ProxmoxConnectionInput = {
  host: '',
  port: 8006,
  tokenId: '',
  tokenSecret: '',
  verifySsl: false,
}

type ActionResult = { status: 'idle' } | { status: 'busy' } | { status: 'ok'; message?: string } | { status: 'error'; message: string }

export function ProxmoxSettings() {
  const [form, setForm] = useState<ProxmoxConnectionInput>(EMPTY_FORM)
  const [hasSecretSaved, setHasSecretSaved] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [testResult, setTestResult] = useState<ActionResult>({ status: 'idle' })
  const [saveResult, setSaveResult] = useState<ActionResult>({ status: 'idle' })

  useEffect(() => {
    getProxmoxConfig()
      .then((config) => {
        if (config.configured) {
          setForm({
            host: config.host ?? '',
            port: config.port ?? 8006,
            tokenId: config.tokenId ?? '',
            tokenSecret: '',
            verifySsl: config.verifySsl ?? false,
          })
          setHasSecretSaved(true)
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
    if (!form.host.trim()) return 'Falta el host.'
    if (!form.tokenId.trim()) return 'Falta el Token ID.'
    if (!form.tokenSecret.trim() && !hasSecretSaved) return 'Falta el secreto del token.'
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
      const result = await testProxmoxConnection(form)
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
      await saveProxmoxConfig(form)
      setHasSecretSaved(true)
      setForm((prev) => ({ ...prev, tokenSecret: '' }))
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
        <h2 className="text-foreground-strong text-sm font-semibold">Proxmox</h2>
        <p className="text-foreground-muted mt-1 text-sm">
          Conecta tu clúster para ver su telemetría en la pestaña Home. Crea un API token de solo lectura en
          Datacenter → Permissions → API Tokens (rol PVEAuditor).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[2fr_1fr]">
        <Field>
          <FieldLabel>Host</FieldLabel>
          <Input
            placeholder="192.168.1.10"
            value={form.host}
            onChange={(event) => setForm((prev) => ({ ...prev, host: event.target.value }))}
          />
          <FieldDescription>Solo la IP o el dominio, sin http(s):// ni barra final.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Puerto</FieldLabel>
          <Input
            type="number"
            value={form.port}
            onChange={(event) => setForm((prev) => ({ ...prev, port: Number(event.target.value) || 0 }))}
          />
        </Field>
      </div>

      <Field>
        <FieldLabel>Token ID</FieldLabel>
        <Input
          placeholder="root@pam!panel"
          value={form.tokenId}
          onChange={(event) => setForm((prev) => ({ ...prev, tokenId: event.target.value }))}
        />
      </Field>

      <Field>
        <FieldLabel>Secreto del token</FieldLabel>
        <Input
          type="password"
          placeholder={hasSecretSaved ? '••••••••  (guardado, déjalo en blanco para no cambiarlo)' : 'xxxxxxxx-xxxx-...'}
          value={form.tokenSecret}
          onChange={(event) => setForm((prev) => ({ ...prev, tokenSecret: event.target.value }))}
        />
        <FieldDescription>El UUID que Proxmox muestra una única vez al crear el token.</FieldDescription>
      </Field>

      <label className="flex items-center gap-2.5 text-sm">
        <Switch
          checked={form.verifySsl}
          onCheckedChange={(checked) => setForm((prev) => ({ ...prev, verifySsl: checked }))}
        />
        Verificar certificado TLS
        <span className="text-foreground-muted">(desactívalo si usas el certificado autofirmado de Proxmox)</span>
      </label>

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
