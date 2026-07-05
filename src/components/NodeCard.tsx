"use client";

import { formatBytes, formatUptime } from "@/lib/format";
import { StatusDot } from "@/components/StatusDot";
import { VmTable } from "@/components/VmTable";
import { DonutChart } from "@/components/DonutChart";
import { UsageBar } from "@/components/UsageBar";
import { RamBreakdown } from "@/components/RamBreakdown";
import type { NodeSummary } from "@/lib/proxmox/types";
import type { K3sNodeSummary } from "@/lib/k3s/types";

const PROXMOX_PORT = 8006;

/**
 * Card summarizing one Proxmox node's status, resource usage, storage, and VMs.
 * Clicking the node name opens that node's Proxmox web UI.
 * @param props.node the node summary to render
 * @param props.k3sNode the k3s node running in this node's VM, for the RAM breakdown
 * @returns a dark card element
 */
export function NodeCard({
  node,
  k3sNode = null,
}: {
  node: NodeSummary;
  k3sNode?: K3sNodeSummary | null;
}): React.JSX.Element {
  const online = node.state === "online";
  const proxmoxUrl = `https://${node.host}:${PROXMOX_PORT}`;

  const cpuFraction = node.cpuFraction ?? 0;
  const memFraction =
    node.memUsedBytes !== null && node.memTotalBytes !== null && node.memTotalBytes > 0
      ? node.memUsedBytes / node.memTotalBytes
      : 0;

  return (
    <div className="rounded-lg border border-border bg-surface p-4 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <a
          href={proxmoxUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold hover:text-accent transition-colors"
        >
          {node.name} ↗
        </a>
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <StatusDot ok={online} />
          {online ? "online" : "offline"}
        </div>
      </div>
      <p className="text-xs text-muted -mt-2">{node.host}</p>

      {online ? (
        <>
          {/* Donut charts */}
          <div className="flex items-center justify-around py-1">
            <div className="flex flex-col items-center gap-1">
              <DonutChart fraction={cpuFraction} label="CPU" color="#3b82f6" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <DonutChart fraction={memFraction} label="RAM" color="#a855f7" />
            </div>
            {node.uptimeSeconds !== null && (
              <div className="flex flex-col items-center text-center">
                <span className="text-xs font-semibold text-slate-300">{formatUptime(node.uptimeSeconds)}</span>
                <span className="text-[10px] text-muted">uptime</span>
              </div>
            )}
          </div>

          {/* RAM breakdown — decomposes used RAM into k8s / VM / host layers */}
          <RamBreakdown node={node} k3sNode={k3sNode} />

          {/* Storage */}
          {node.storage.length > 0 && (
            <div className="border-t border-border pt-2 flex flex-col gap-2">
              <p className="text-[10px] uppercase tracking-wide text-muted">Storage</p>
              {node.storage.map((s) => (
                <UsageBar
                  key={s.storage}
                  label={`${s.storage} (${s.type})`}
                  fraction={s.usedBytes / s.totalBytes}
                  detail={`${formatBytes(s.usedBytes)} / ${formatBytes(s.totalBytes)}`}
                />
              ))}
            </div>
          )}

          {/* VMs */}
          <div className="border-t border-border pt-2">
            <p className="text-[10px] uppercase tracking-wide text-muted mb-1">
              VMs ({node.vms.length})
            </p>
            <VmTable vms={node.vms} />
          </div>
        </>
      ) : (
        <p className="text-sm text-bad">{node.error ?? "Unreachable"}</p>
      )}
    </div>
  );
}
