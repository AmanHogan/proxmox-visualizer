import { StatusDot } from "@/components/StatusDot";
import { UsageBar } from "@/components/UsageBar";
import { formatBytes, formatPercent } from "@/lib/format";
import type { K3sNodeSummary } from "@/lib/k3s/types";

/**
 * Table of k3s nodes: name, ready state, kubelet version, and live CPU/RAM
 * utilization from metrics-server (falls back to capacity-only if metrics
 * are unavailable).
 * @param props.nodes the k3s node summaries to render
 * @returns a table section, or nothing if there are no nodes
 */
export function K3sTable({ nodes }: { nodes: K3sNodeSummary[] }): React.JSX.Element | null {
  if (nodes.length === 0) return null;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold mb-3">k3s nodes</h2>
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border text-left text-muted">
            <th className="py-1.5 font-medium">Node</th>
            <th className="py-1.5 font-medium">Ready</th>
            <th className="py-1.5 font-medium">Kubelet</th>
            <th className="py-1.5 font-medium w-1/4">CPU</th>
            <th className="py-1.5 font-medium w-1/4">Memory</th>
          </tr>
        </thead>
        <tbody>
          {nodes.map((node) => (
            <tr key={node.name} className="border-b border-border last:border-0">
              <td className="py-2 text-slate-300">{node.name}</td>
              <td className="py-2">
                <span className="flex items-center gap-1.5">
                  <StatusDot ok={node.ready} />
                  {node.ready ? "ready" : "not ready"}
                </span>
              </td>
              <td className="py-2 text-muted">{node.kubeletVersion}</td>
              <td className="py-2 pr-4">
                {node.cpuUsageFraction !== null ? (
                  <UsageBar
                    label={`${node.cpuCapacityCores} cores`}
                    fraction={node.cpuUsageFraction}
                    detail={formatPercent(node.cpuUsageFraction)}
                  />
                ) : (
                  <span className="text-muted">{node.cpuCapacityCores} cores</span>
                )}
              </td>
              <td className="py-2">
                {node.memUsageBytes !== null ? (
                  <UsageBar
                    label={formatBytes(node.memCapacityBytes)}
                    fraction={node.memUsageBytes / node.memCapacityBytes}
                    detail={`${formatBytes(node.memUsageBytes)} / ${formatBytes(node.memCapacityBytes)}`}
                  />
                ) : (
                  <span className="text-muted">{formatBytes(node.memCapacityBytes)}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
