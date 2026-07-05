/** Domain types for Proxmox node/VM status, shaped for this dashboard's UI. */

export type NodeState = "online" | "offline";

export interface StorageSummary {
  storage: string;
  usedBytes: number;
  totalBytes: number;
  type: string;
}

export interface VmSummary {
  vmid: number;
  name: string;
  status: "running" | "stopped" | "paused" | "unknown";
  cpuFraction: number;
  memBytes: number;
  maxMemBytes: number;
  uptimeSeconds: number;
}

export interface NodeSummary {
  name: string;
  host: string;
  state: NodeState;
  cpuFraction: number | null;
  memUsedBytes: number | null;
  memTotalBytes: number | null;
  uptimeSeconds: number | null;
  loadavg: [string, string, string] | null;
  vms: VmSummary[];
  storage: StorageSummary[];
  error: string | null;
}

/** Raw shape of `GET /nodes/{node}/status`. */
export interface ProxmoxNodeStatusResponse {
  data: {
    cpu: number;
    memory: { used: number; total: number; free: number };
    uptime: number;
    loadavg: [string, string, string];
  };
}

/** Raw shape of one entry in `GET /nodes/{node}/qemu`. */
export interface ProxmoxQemuEntry {
  vmid: number;
  name?: string;
  status: string;
  cpu?: number;
  mem?: number;
  maxmem?: number;
  uptime?: number;
}

export interface ProxmoxQemuResponse {
  data: ProxmoxQemuEntry[];
}

/** Raw shape of one entry in `GET /nodes/{node}/storage`. */
export interface ProxmoxStorageEntry {
  storage: string;
  used: number;
  total: number;
  type: string;
  active?: number;
}

export interface ProxmoxStorageResponse {
  data: ProxmoxStorageEntry[];
}
