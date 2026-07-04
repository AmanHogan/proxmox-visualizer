/** Domain types for k3s node status, shaped for this dashboard's UI. */

export interface K3sNodeSummary {
  name: string;
  ready: boolean;
  kubeletVersion: string;
  osImage: string;
  cpuCapacity: string;
  memCapacity: string;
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
