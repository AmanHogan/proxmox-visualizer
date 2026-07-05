/** Domain types for k3s node status, shaped for this dashboard's UI. */

export interface K3sNodeSummary {
  name: string;
  ready: boolean;
  kubeletVersion: string;
  osImage: string;
  cpuCapacityCores: number;
  memCapacityBytes: number;
  /** Fraction of CPU capacity in use per metrics-server, or null if metrics are unavailable. */
  cpuUsageFraction: number | null;
  /** Bytes of memory in use per metrics-server, or null if metrics are unavailable. */
  memUsageBytes: number | null;
}

/** Raw shape of `GET /api/v1/nodes` on the Kubernetes API. */
export interface K8sNodeListResponse {
  items: Array<{
    metadata: { name: string };
    status: {
      conditions: Array<{ type: string; status: string }>;
      nodeInfo: { kubeletVersion: string; osImage: string };
      capacity: { cpu: string; memory: string };
    };
  }>;
}

/** Raw shape of `GET /apis/metrics.k8s.io/v1beta1/nodes` (metrics-server). */
export interface K8sNodeMetricsResponse {
  items: Array<{
    metadata: { name: string };
    usage: { cpu: string; memory: string };
  }>;
}
