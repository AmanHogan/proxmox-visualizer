"use client";

import { formatBytes, formatPercent } from "@/lib/format";
import { UsageBar } from "@/components/UsageBar";
import { DonutChart } from "@/components/DonutChart";
import type { NodeSummary } from "@/lib/proxmox/types";

/**
 * Combined cluster-wide resource totals across all online nodes.
 * @param props.nodes all node summaries
 * @returns a summary bar
 */
export function ClusterSummary({ nodes }: { nodes: NodeSummary[] }): React.JSX.Element {
  const online = nodes.filter((n) => n.state === "online");
  const offline = nodes.length - online.length;

  const totalCpu = online.reduce((sum, n) => sum + (n.cpuFraction ?? 0), 0);
  const avgCpu = online.length > 0 ? totalCpu / online.length : 0;

  const totalMemUsed = online.reduce((sum, n) => sum + (n.memUsedBytes ?? 0), 0);
  const totalMemTotal = online.reduce((sum, n) => sum + (n.memTotalBytes ?? 0), 0);
  const memFraction = totalMemTotal > 0 ? totalMemUsed / totalMemTotal : 0;

  const totalVms = online.reduce((sum, n) => sum + n.vms.length, 0);
  const runningVms = online.reduce(
    (sum, n) => sum + n.vms.filter((v) => v.status === "running").length,
    0
  );

  const totalStorageUsed = online.reduce(
    (sum, n) => sum + n.storage.reduce((s2, st) => s2 + st.usedBytes, 0),
    0
  );
  const totalStorageTotal = online.reduce(
    (sum, n) => sum + n.storage.reduce((s2, st) => s2 + st.totalBytes, 0),
    0
  );
  const storageFraction = totalStorageTotal > 0 ? totalStorageUsed / totalStorageTotal : 0;

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold">Cluster totals</h2>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span>
            <span className="text-ok font-medium">{online.length}</span> online
          </span>
          {offline > 0 && (
            <span>
              <span className="text-bad font-medium">{offline}</span> offline
            </span>
          )}
          <span>
            <span className="text-slate-300 font-medium">{runningVms}</span>/{totalVms} VMs running
          </span>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-4">
        <DonutChart fraction={avgCpu} label="avg CPU" color="#3b82f6" size={72} />
        <DonutChart fraction={memFraction} label="RAM" color="#a855f7" size={72} />
        <DonutChart fraction={storageFraction} label="disk" color="#f59e0b" size={72} />
        <div className="flex-1 flex flex-col gap-2">
          <UsageBar
            label="Avg CPU"
            fraction={avgCpu}
            detail={formatPercent(avgCpu)}
          />
          <UsageBar
            label="Total RAM"
            fraction={memFraction}
            detail={`${formatBytes(totalMemUsed)} / ${formatBytes(totalMemTotal)}`}
          />
          <UsageBar
            label="Total Storage"
            fraction={storageFraction}
            detail={`${formatBytes(totalStorageUsed)} / ${formatBytes(totalStorageTotal)}`}
          />
        </div>
      </div>
    </div>
  );
}
