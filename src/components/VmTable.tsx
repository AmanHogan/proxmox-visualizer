import { formatBytes, formatPercent, formatUptime } from "@/lib/format";
import type { VmSummary } from "@/lib/proxmox/types";

/**
 * Compact list of VMs for a single node: name, status, and a summary line of
 * CPU/RAM/uptime when running.
 * @param props.vms the VMs to render
 * @returns a list, or a placeholder line if there are no VMs
 */
export function VmTable({ vms }: { vms: VmSummary[] }): React.JSX.Element {
  if (vms.length === 0) {
    return <p className="mt-2 text-sm text-slate-500">No VMs on this node.</p>;
  }

  return (
    <ul className="mt-2 divide-y divide-slate-100 border-t border-slate-200">
      {vms.map((vm) => (
        <li key={vm.vmid} className="py-1.5 text-sm">
          <div className="flex items-center justify-between">
            <span>
              {vm.name} <span className="text-slate-400">#{vm.vmid}</span>
            </span>
            <span className={vm.status === "running" ? "text-ok" : "text-slate-500"}>{vm.status}</span>
          </div>
          {vm.status === "running" ? (
            <p className="text-xs text-slate-500">
              CPU {formatPercent(vm.cpuFraction)} · RAM {formatBytes(vm.memBytes)}/{formatBytes(vm.maxMemBytes)} · Up{" "}
              {formatUptime(vm.uptimeSeconds)}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
