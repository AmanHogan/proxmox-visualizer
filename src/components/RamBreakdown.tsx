import { formatBytes } from "@/lib/format";
import type { NodeSummary } from "@/lib/proxmox/types";
import type { K3sNodeSummary } from "@/lib/k3s/types";

interface Segment {
  label: string;
  bytes: number;
  color: string;
}

/**
 * Stacked bar decomposing a Proxmox node's used RAM into layers:
 * k8s workloads (from metrics-server, when the node's VM is a k3s node),
 * the VM's remaining footprint, the Proxmox host's own overhead, and free.
 * @param props.node the Proxmox node summary
 * @param props.k3sNode the k3s node running in this node's VM, if any
 * @returns a stacked usage bar with a legend, or nothing without memory data
 */
export function RamBreakdown({
  node,
  k3sNode,
}: {
  node: NodeSummary;
  k3sNode: K3sNodeSummary | null;
}): React.JSX.Element | null {
  if (node.memUsedBytes === null || node.memTotalBytes === null || node.memTotalBytes === 0) {
    return null;
  }

  const hostUsed = node.memUsedBytes;
  const total = node.memTotalBytes;
  const vmUsed = node.vms
    .filter((vm) => vm.status === "running")
    .reduce((sum, vm) => sum + vm.memBytes, 0);
  const k8sUsed = k3sNode?.memUsageBytes ?? null;

  const segments: Segment[] = [];
  if (k8sUsed !== null) {
    segments.push({ label: "k8s workloads", bytes: Math.min(k8sUsed, vmUsed), color: "#a855f7" });
    segments.push({ label: "VM overhead", bytes: Math.max(vmUsed - k8sUsed, 0), color: "#3b82f6" });
  } else if (vmUsed > 0) {
    segments.push({ label: "VMs", bytes: vmUsed, color: "#3b82f6" });
  }
  segments.push({ label: "Proxmox host", bytes: Math.max(hostUsed - vmUsed, 0), color: "#64748b" });
  segments.push({ label: "free", bytes: Math.max(total - hostUsed, 0), color: "#2e3a4e" });

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-slate-400">RAM breakdown</span>
        <span className="text-slate-300 tabular-nums">
          {formatBytes(hostUsed)} / {formatBytes(total)}
        </span>
      </div>
      <div className="flex h-2 rounded-full overflow-hidden bg-border">
        {segments.map((s) => (
          <div
            key={s.label}
            style={{ width: `${(s.bytes / total) * 100}%`, backgroundColor: s.color }}
            title={`${s.label}: ${formatBytes(s.bytes)}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-muted">
        {segments
          .filter((s) => s.label !== "free")
          .map((s) => (
            <span key={s.label} className="flex items-center gap-1">
              <span
                className="inline-block h-1.5 w-1.5 rounded-sm"
                style={{ backgroundColor: s.color }}
              />
              {s.label} {formatBytes(s.bytes)} ({Math.round((s.bytes / total) * 100)}%)
            </span>
          ))}
      </div>
    </div>
  );
}
