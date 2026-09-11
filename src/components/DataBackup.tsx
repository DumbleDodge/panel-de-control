import { CircleCheck, CircleX, Download, Upload } from '@appica/icons-react'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@appica/ui-react/alert-dialog'
import { Button } from '@appica/ui-react/button'
import { useRef, useState } from 'react'
import { getBudget, importBudget } from '../lib/budgetApi'
import type { Service, ServiceGroup } from '../types'
import type { BudgetData } from '../types/budget'

const SERVICES_KEY = 'panel-de-control:services'
const GROUPS_KEY = 'panel-de-control:groups'

interface Backup {
  version: 1
  exportedAt: string
  budget: BudgetData
  services: Service[]
  groups: ServiceGroup[]
}

type Result = { status: 'idle' } | { status: 'ok'; message: string } | { status: 'error'; message: string }

export function DataBackup() {
  const [result, setResult] = useState<Result>({ status: 'idle' })
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = async () => {
    try {
      const budget = await getBudget()
      const services = JSON.parse(localStorage.getItem(SERVICES_KEY) ?? '[]') as Service[]
      const groups = JSON.parse(localStorage.getItem(GROUPS_KEY) ?? '[]') as ServiceGroup[]
      const backup: Backup = { version: 1, exportedAt: new Date().toISOString(), budget, services, groups }

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `panel-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      setResult({ status: 'ok', message: 'Backup descargado.' })
    } catch (err) {
      setResult({ status: 'error', message: err instanceof Error ? err.message : 'Error desconocido' })
    }
  }

  const handleFileSelected = (file: File | null) => {
    if (!file) return
    setPendingFile(file)
  }

  const runImport = async () => {
    const file = pendingFile
    setPendingFile(null)
    if (!file) return
    try {
      const text = await file.text()
      const backup = JSON.parse(text) as Partial<Backup>
      if (!backup.budget) {
        setResult({ status: 'error', message: 'El fichero no tiene el formato esperado.' })
        return
      }
      await importBudget(backup.budget)
      if (Array.isArray(backup.services)) localStorage.setItem(SERVICES_KEY, JSON.stringify(backup.services))
      if (Array.isArray(backup.groups)) localStorage.setItem(GROUPS_KEY, JSON.stringify(backup.groups))
      window.location.reload()
    } catch (err) {
      setResult({ status: 'error', message: err instanceof Error ? err.message : 'Error desconocido' })
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="border-border flex flex-col gap-4 rounded-lg border p-4">
      <div>
        <h2 className="text-foreground-strong text-sm font-semibold">Copia de seguridad</h2>
        <p className="text-foreground-muted mt-1 text-sm">
          Exporta el presupuesto, servicios y grupos para llevarlos a otra instalación del panel, o restaura un backup
          anterior.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={handleExport}>
          <Download data-icon="start" />
          Exportar datos
        </Button>
        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
          <Upload data-icon="start" />
          Importar datos
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(event) => handleFileSelected(event.target.files?.[0] ?? null)}
        />

        {result.status === 'ok' && (
          <span className="text-success flex items-center gap-1.5 text-sm">
            <CircleCheck className="size-4" /> {result.message}
          </span>
        )}
        {result.status === 'error' && (
          <span className="text-error flex items-center gap-1.5 text-sm">
            <CircleX className="size-4" /> {result.message}
          </span>
        )}
      </div>

      <AlertDialog open={pendingFile !== null} onOpenChange={(open) => !open && setPendingFile(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Importar «{pendingFile?.name}»?</AlertDialogTitle>
            <AlertDialogDescription>
              Esto sustituirá tu presupuesto, servicios y grupos actuales por los del backup. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="soft">Cancelar</Button>} />
            <Button variant="destructive" onClick={runImport}>
              Importar y sustituir
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
