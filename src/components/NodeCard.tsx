import { formatBytes, formatPercent, formatUptime } from "@/lib/format";
import { StatusDot } from "@/components/StatusDot";
import { VmTable } from "@/components/VmTable";
import type { NodeSummary } from "@/lib/proxmox/types";

/**
 * Card summarizing one Proxmox node's status and its VMs.
 * @param props.node the node summary to render
 * @returns a card element
 */
export function NodeCard({ node }: { node: NodeSummary }): React.JSX.Element {
  const online = node.state === "online";

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">{node.name}</h2>
        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <StatusDot ok={online} />
          {online ? "online" : "offline"}
        </div>
      </div>
      <p className="text-xs text-slate-400">{node.host}</p>

      {online && node.cpuFraction !== null ? (
        <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
          <div>
            <dt className="text-slate-500">CPU</dt>
            <dd className="font-medium">{formatPercent(node.cpuFraction)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">RAM</dt>
            <dd className="font-medium">
              {node.memUsedBytes !== null && node.memTotalBytes !== null
                ? `${formatPercent(node.memUsedBytes / node.memTotalBytes)}`
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Uptime</dt>
            <dd className="font-medium">
              {node.uptimeSeconds !== null ? formatUptime(node.uptimeSeconds) : "—"}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="mt-3 text-sm text-bad">{node.error ?? "Unreachable"}</p>
      )}

      {node.memUsedBytes !== null && node.memTotalBytes !== null ? (
        <p className="mt-1 text-xs text-slate-400">
          {formatBytes(node.memUsedBytes)} / {formatBytes(node.memTotalBytes)} RAM
        </p>
      ) : null}

      <VmTable vms={node.vms} />
    </div>
  );
}
