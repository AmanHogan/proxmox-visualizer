import { getConfig } from "@/lib/env";
import { describeError } from "@/lib/describe-error";
import { proxmoxFetch } from "@/lib/proxmox/client";
import type {
  NodeSummary,
  ProxmoxNodeStatusResponse,
  ProxmoxQemuResponse,
  ProxmoxStorageResponse,
  StorageSummary,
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
    const [statusRes, qemuRes, storageRes] = await Promise.all([
      proxmoxFetch<ProxmoxNodeStatusResponse>(host, `/nodes/${name}/status`, tokenSecret),
      proxmoxFetch<ProxmoxQemuResponse>(host, `/nodes/${name}/qemu`, tokenSecret),
      proxmoxFetch<ProxmoxStorageResponse>(host, `/nodes/${name}/storage`, tokenSecret),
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

    // Sort by name — the API returns storage in arbitrary order, which made
    // rows jump around between polls.
    const storage: StorageSummary[] = storageRes.data
      .filter((s) => s.total > 0)
      .map((s) => ({
        storage: s.storage,
        usedBytes: s.used,
        totalBytes: s.total,
        type: s.type,
      }))
      .sort((a, b) => a.storage.localeCompare(b.storage));

    return {
      name,
      host,
      state: "online",
      cpuFraction: statusRes.data.cpu,
      // Use total-free rather than `used` — Linux page cache inflates `used`
      // significantly on idle nodes, making RAM look 80%+ when it's mostly cache.
      memUsedBytes: statusRes.data.memory.total - statusRes.data.memory.free,
      memTotalBytes: statusRes.data.memory.total,
      uptimeSeconds: statusRes.data.uptime,
      loadavg: statusRes.data.loadavg,
      vms,
      storage,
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
      storage: [],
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
