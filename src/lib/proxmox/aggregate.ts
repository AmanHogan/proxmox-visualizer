import { getConfig } from "@/lib/env";
import { describeError } from "@/lib/describe-error";
import { proxmoxFetch } from "@/lib/proxmox/client";
import type {
  NodeSummary,
  ProxmoxNodeStatusResponse,
  ProxmoxQemuResponse,
  VmSummary,
} from "@/lib/proxmox/types";

/**
 * Maps a raw Proxmox qemu status string to the narrower set this UI renders.
 * @param status the raw status string from the Proxmox API
 * @returns the normalized VM status
 */
function normalizeVmStatus(status: string): VmSummary["status"] {
  if (status === "running" || status === "stopped" || status === "paused") {
    return status;
  }
  return "unknown";
}

/**
 * Fetches status + VM list for a single node, falling back to an offline
 * summary if the node doesn't respond.
 * @param name the configured short name for the node (e.g. "pve1")
 * @param host the node's IP or hostname
 * @param tokenSecret this node's own API token secret
 * @returns the node's summary, marked offline on any failure
 */
async function fetchNodeSummary(name: string, host: string, tokenSecret: string): Promise<NodeSummary> {
  try {
    const [statusRes, qemuRes] = await Promise.all([
      proxmoxFetch<ProxmoxNodeStatusResponse>(host, `/nodes/${name}/status`, tokenSecret),
      proxmoxFetch<ProxmoxQemuResponse>(host, `/nodes/${name}/qemu`, tokenSecret),
    ]);

    const vms: VmSummary[] = qemuRes.data.map((vm) => ({
      vmid: vm.vmid,
      name: vm.name ?? `vm-${vm.vmid}`,
      status: normalizeVmStatus(vm.status),
      cpuFraction: vm.cpu ?? 0,
      memBytes: vm.mem ?? 0,
      maxMemBytes: vm.maxmem ?? 0,
      uptimeSeconds: vm.uptime ?? 0,
    }));
    vms.sort((a, b) => a.vmid - b.vmid);

    return {
      name,
      host,
      state: "online",
      cpuFraction: statusRes.data.cpu,
      memUsedBytes: statusRes.data.memory.used,
      memTotalBytes: statusRes.data.memory.total,
      uptimeSeconds: statusRes.data.uptime,
      loadavg: statusRes.data.loadavg,
      vms,
      error: null,
    };
  } catch (error) {
    return {
      name,
      host,
      state: "offline",
      cpuFraction: null,
      memUsedBytes: null,
      memTotalBytes: null,
      uptimeSeconds: null,
      loadavg: null,
      vms: [],
      error: describeError(error),
    };
  }
}

/**
 * Fetches summaries for every configured Proxmox node in parallel.
 * @returns one summary per configured node, in configured order
 */
export async function fetchAllNodeSummaries(): Promise<NodeSummary[]> {
  const { nodes } = getConfig();
  return Promise.all(nodes.map((node) => fetchNodeSummary(node.name, node.host, node.tokenSecret)));
}
