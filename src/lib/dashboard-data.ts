import { fetchAllNodeSummaries } from "@/lib/proxmox/aggregate";
import { fetchK3sNodes } from "@/lib/k3s/client";
import type { NodeSummary } from "@/lib/proxmox/types";
import type { K3sNodeSummary } from "@/lib/k3s/types";

export interface DashboardData {
  nodes: NodeSummary[];
  k3sNodes: K3sNodeSummary[] | null;
  fetchedAt: string;
}

/**
 * Fetches the full dashboard snapshot: all Proxmox node/VM data plus the
 * optional k3s node list.
 * @returns the combined dashboard data
 */
export async function fetchDashboardData(): Promise<DashboardData> {
  const [nodes, k3sNodes] = await Promise.all([fetchAllNodeSummaries(), fetchK3sNodes()]);
  return { nodes, k3sNodes, fetchedAt: new Date().toISOString() };
}
