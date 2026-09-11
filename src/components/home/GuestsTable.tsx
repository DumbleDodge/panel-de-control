import { Box, ChevronDown, ChevronUp, ChevronsUpDown, Pencil } from '@appica/icons-react'
import { Badge } from '@appica/ui-react/badge'
import { Button } from '@appica/ui-react/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@appica/ui-react/table'
import { useMemo, useState } from 'react'
import { formatBytes, formatUptime, percent } from '../../lib/format'
import type { GuestsPrefs, GuestsSortKey, GuestsStatusFilter } from '../../lib/useGuestsPrefs'
import { useGuestsPrefs } from '../../lib/useGuestsPrefs'
import type { ProxmoxGuest } from '../../types/proxmox'
import { SectionHeading } from '../SectionHeading'
import { GuestsPrefsDialog } from './GuestsPrefsDialog'
import { MetricCell } from './MetricCell'

const STATUS_VARIANT: Record<string, 'success' | 'soft' | 'warning'> = {
  running: 'success',
  stopped: 'soft',
  paused: 'warning',
}

type TypeFilter = 'all' | 'qemu' | 'lxc'
type SortState = { key: GuestsSortKey; dir: 'asc' | 'desc' } | null

const STATUS_OPTIONS: { value: GuestsStatusFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'running', label: 'En marcha' },
  { value: 'stopped', label: 'Detenidos' },
]

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'qemu', label: 'VM' },
  { value: 'lxc', label: 'LXC' },
]

function SortableHead({
  label,
  sortKey,
  sort,
  onToggle,
  className,
}: {
  label: string
  sortKey: GuestsSortKey
  sort: SortState
  onToggle: (key: GuestsSortKey) => void
  className?: string
}) {
  const active = sort?.key === sortKey
  const Icon = active ? (sort.dir === 'asc' ? ChevronUp : ChevronDown) : ChevronsUpDown

  return (
    <TableHead className={className}>
      <button
        type="button"
        onClick={() => onToggle(sortKey)}
        className={`hover:text-foreground-strong -mx-1 flex items-center gap-1 rounded px-1 ${active ? 'text-foreground-strong' : ''}`}
      >
        {label}
        <Icon className="size-3.5" />
      </button>
    </TableHead>
  )
}

export function GuestsTable({ guests }: { guests: ProxmoxGuest[] }) {
  const { prefs, setPrefs } = useGuestsPrefs()
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<GuestsStatusFilter>(prefs.statusFilter)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [sort, setSort] = useState<SortState>(prefs.sortKey ? { key: prefs.sortKey, dir: prefs.sortDir } : null)

  const toggleSort = (key: GuestsSortKey) => {
    setSort((prev) => {
      if (prev?.key !== key) return { key, dir: 'desc' }
      if (prev.dir === 'desc') return { key, dir: 'asc' }
      return null
    })
  }

  const handleSavePrefs = (next: GuestsPrefs) => {
    setPrefs(next)
    setStatusFilter(next.statusFilter)
    setSort(next.sortKey ? { key: next.sortKey, dir: next.sortDir } : null)
  }

  const visibleGuests = useMemo(() => {
    let result = guests
    if (statusFilter !== 'all') result = result.filter((guest) => guest.status === statusFilter)
    if (typeFilter !== 'all') result = result.filter((guest) => guest.type === typeFilter)

    if (sort) {
      const valueOf = (guest: ProxmoxGuest) => {
        if (sort.key === 'cpu') return guest.status === 'running' ? (guest.cpuPercent ?? 0) : -1
        if (sort.key === 'mem') return guest.status === 'running' ? guest.memUsed : -1
        return guest.status === 'running' ? guest.uptime : -1
      }
      result = [...result].sort((a, b) => (valueOf(a) - valueOf(b)) * (sort.dir === 'asc' ? 1 : -1))
    }

    return result
  }, [guests, statusFilter, typeFilter, sort])

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <SectionHeading title="Máquinas virtuales y contenedores" icon={Box} tone="success" />
        <Button variant="ghost" size="sm" onClick={() => setPrefsOpen(true)}>
          <Pencil data-icon="start" />
          Editar
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1">
          {STATUS_OPTIONS.map((option) => (
            <Button
              key={option.value}
              size="sm"
              variant={statusFilter === option.value ? 'secondary' : 'ghost'}
              onClick={() => setStatusFilter(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
        <div className="bg-border h-4 w-px" />
        <div className="flex items-center gap-1">
          {TYPE_OPTIONS.map((option) => (
            <Button
              key={option.value}
              size="sm"
              variant={typeFilter === option.value ? 'secondary' : 'ghost'}
              onClick={() => setTypeFilter(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      {visibleGuests.length === 0 ? (
        <p className="text-foreground-muted text-sm">
          {guests.length === 0 ? 'No hay máquinas virtuales ni contenedores.' : 'Ningún elemento coincide con el filtro.'}
        </p>
      ) : (
        <Table
          size="sm"
          hoverableRows
          stripedRows
          className="border-border [&>thead>tr>th]:bg-background-strong [&>tbody>tr:nth-child(2n)]:bg-background-muted/40"
        >
          <TableHeader>
            <TableRow>
              <TableHead className="w-full">Nombre</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Nodo</TableHead>
              <TableHead>Estado</TableHead>
              <SortableHead label="CPU" sortKey="cpu" sort={sort} onToggle={toggleSort} />
              <SortableHead label="RAM" sortKey="mem" sort={sort} onToggle={toggleSort} />
              <SortableHead label="Uptime" sortKey="uptime" sort={sort} onToggle={toggleSort} className="text-end" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleGuests.map((guest) => (
              <TableRow key={guest.id}>
                <TableCell className="font-medium">
                  {guest.name} <span className="text-foreground-muted">#{guest.vmid}</span>
                </TableCell>
                <TableCell>{guest.type === 'qemu' ? 'VM' : 'LXC'}</TableCell>
                <TableCell>{guest.node}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[guest.status] ?? 'soft'} size="sm">
                    {guest.status}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {guest.status === 'running' ? <MetricCell percentValue={guest.cpuPercent ?? 0} /> : '-'}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {guest.status === 'running' && guest.memTotal ? (
                    <MetricCell
                      percentValue={percent(guest.memUsed, guest.memTotal)}
                      detail={`${formatBytes(guest.memUsed)} / ${formatBytes(guest.memTotal)}`}
                    />
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell className="text-end">
                  {guest.status === 'running' ? formatUptime(guest.uptime) : '-'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <GuestsPrefsDialog open={prefsOpen} onOpenChange={setPrefsOpen} prefs={prefs} onSave={handleSavePrefs} />
    </section>
  )
}
