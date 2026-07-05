import { formatBytes, formatPercent, formatUptime } from "@/lib/format";
import type { VmSummary } from "@/lib/proxmox/types";

/**
 * Compact list of VMs for a single node.
 * @param props.vms the VMs to render
 * @returns a list or placeholder
 */
export function VmTable({ vms }: { vms: VmSummary[] }): React.JSX.Element {
  if (vms.length === 0) {
    return <p className="text-xs text-muted">No VMs.</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {vms.map((vm) => (
        <li key={vm.vmid} className="py-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-300">
              {vm.name} <span className="text-muted">#{vm.vmid}</span>
            </span>
            <span className={vm.status === "running" ? "text-ok" : "text-muted"}>
              {vm.status}
            </span>
          </div>
          {vm.status === "running" && (
            <p className="text-muted mt-0.5">
              CPU {formatPercent(vm.cpuFraction)} · {formatBytes(vm.memBytes)}/{formatBytes(vm.maxMemBytes)} · Up {formatUptime(vm.uptimeSeconds)}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
