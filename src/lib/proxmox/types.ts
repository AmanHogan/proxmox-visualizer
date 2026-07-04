/** Domain types for Proxmox node/VM status, shaped for this dashboard's UI. */

export type NodeState = "online" | "offline";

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
