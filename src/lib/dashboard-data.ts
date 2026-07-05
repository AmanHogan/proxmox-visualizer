import { fetchAllNodeSummaries } from "@/lib/proxmox/aggregate";
import { fetchK3sNodes } from "@/lib/k3s/client";
import { fetchMinioBuckets } from "@/lib/minio/client";
import type { NodeSummary } from "@/lib/proxmox/types";
import type { K3sNodeSummary } from "@/lib/k3s/types";
import type { MinioBucketSummary } from "@/lib/minio/client";

export interface DashboardData {
  nodes: NodeSummary[];
  k3sNodes: K3sNodeSummary[] | null;
  minioBuckets: MinioBucketSummary[] | null;
  fetchedAt: string;
}

/**
 * Fetches the full dashboard snapshot: Proxmox nodes, k3s nodes, and MinIO buckets.
 * @returns the combined dashboard data
 */
export async function fetchDashboardData(): Promise<DashboardData> {
  const [nodes, k3sNodes, minioBuckets] = await Promise.all([
    fetchAllNodeSummaries(),
    fetchK3sNodes(),
    fetchMinioBuckets(),
  ]);
  return { nodes, k3sNodes, minioBuckets, fetchedAt: new Date().toISOString() };
}
