import { Badge } from '@appica/ui-react/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@appica/ui-react/table'
import { formatBytes, formatUptime, percent } from '../../lib/format'
import type { ProxmoxGuest, ProxmoxNode } from '../../types/proxmox'
import { MetricCell } from './MetricCell'

export function NodesTable({ nodes, guests }: { nodes: ProxmoxNode[]; guests: ProxmoxGuest[] }) {
  return (
    <Table
      size="sm"
      hoverableRows
      stripedRows
      className="border-border [&>thead>tr>th]:bg-background-strong [&>tbody>tr:nth-child(2n)]:bg-background-muted/40"
    >
      <TableHeader>
        <TableRow>
          <TableHead className="w-full">Nodo</TableHead>
          <TableHead>CPU</TableHead>
          <TableHead>RAM</TableHead>
          <TableHead>Disco</TableHead>
          <TableHead>Uptime</TableHead>
          <TableHead>VMs</TableHead>
          <TableHead className="text-end">CTs</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {nodes.map((node) => {
          const nodeGuests = guests.filter((guest) => guest.node === node.name)
          const vmCount = nodeGuests.filter((guest) => guest.type === 'qemu').length
          const ctCount = nodeGuests.filter((guest) => guest.type === 'lxc').length

          return (
            <TableRow key={node.id}>
              <TableCell className="font-medium">
                <span
                  className={`mr-2 inline-block size-2 rounded-full ${
                    node.status === 'online' ? 'bg-success-emphasis' : 'bg-error-emphasis'
                  }`}
                />
                {node.name}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <MetricCell percentValue={node.cpuPercent ?? 0} />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <MetricCell
                  percentValue={percent(node.memUsed, node.memTotal)}
                  detail={`${formatBytes(node.memUsed)} / ${formatBytes(node.memTotal)}`}
                />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <MetricCell
                  percentValue={percent(node.diskUsed, node.diskTotal)}
                  detail={`${formatBytes(node.diskUsed)} / ${formatBytes(node.diskTotal)}`}
                />
              </TableCell>
              <TableCell className="whitespace-nowrap">{formatUptime(node.uptime)}</TableCell>
              <TableCell>
                <Badge variant="soft" size="sm">
                  {vmCount}
                </Badge>
              </TableCell>
              <TableCell className="text-end">
                <Badge variant="soft" size="sm">
                  {ctCount}
                </Badge>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
