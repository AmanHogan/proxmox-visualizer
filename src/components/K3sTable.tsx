import { StatusDot } from "@/components/StatusDot";
import type { K3sNodeSummary } from "@/lib/k3s/types";

/**
 * Table of k3s nodes: name, ready state, kubelet version, OS, CPU/RAM capacity.
 * @param props.nodes the k3s node summaries to render
 * @returns a table section, or nothing if there are no nodes to show
 */
export function K3sTable({ nodes }: { nodes: K3sNodeSummary[] }): React.JSX.Element | null {
  if (nodes.length === 0) {
    return null;
  }

  return (
    <section className="mt-8">
      <h2 className="text-base font-semibold">k3s nodes</h2>
      <table className="mt-2 w-full max-w-3xl text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-500">
            <th className="py-1 font-medium">Node</th>
            <th className="py-1 font-medium">Ready</th>
            <th className="py-1 font-medium">Kubelet</th>
            <th className="py-1 font-medium">OS</th>
            <th className="py-1 font-medium">CPU</th>
            <th className="py-1 font-medium">Memory</th>
          </tr>
        </thead>
        <tbody>
          {nodes.map((node) => (
            <tr key={node.name} className="border-b border-slate-100 last:border-0">
              <td className="py-1.5">{node.name}</td>
              <td className="py-1.5">
                <span className="flex items-center gap-1.5">
                  <StatusDot ok={node.ready} />
                  {node.ready ? "ready" : "not ready"}
                </span>
              </td>
              <td className="py-1.5">{node.kubeletVersion}</td>
              <td className="py-1.5">{node.osImage}</td>
              <td className="py-1.5">{node.cpuCapacity}</td>
              <td className="py-1.5">{node.memCapacity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
