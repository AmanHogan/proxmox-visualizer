import { Agent, fetch as undiciFetch } from "undici";
import { getConfig } from "@/lib/env";
import type { K8sNodeListResponse, K3sNodeSummary } from "@/lib/k3s/types";

/** k3s's built-in API server also uses a self-signed cert in this homelab. */
const insecureAgent = new Agent({ connect: { rejectUnauthorized: false } });

const REQUEST_TIMEOUT_MS = 5000;

/**
 * Fetches k3s node status if `K3S_API_URL`/`K3S_API_TOKEN` are configured.
 * @returns node summaries, or `null` if the k3s integration isn't configured
 */
export async function fetchK3sNodes(): Promise<K3sNodeSummary[] | null> {
  const { k3s } = getConfig();
  if (!k3s) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await undiciFetch(`${k3s.apiUrl}/api/v1/nodes`, {
      dispatcher: insecureAgent,
      signal: controller.signal,
      headers: { Authorization: `Bearer ${k3s.token}` },
    });

    if (!response.ok) {
      throw new Error(`k3s API returned ${response.status}`);
    }

    const body = (await response.json()) as K8sNodeListResponse;
    return body.items.map((item) => ({
      name: item.metadata.name,
      ready: item.status.conditions.some((c) => c.type === "Ready" && c.status === "True"),
      kubeletVersion: item.status.nodeInfo.kubeletVersion,
      osImage: item.status.nodeInfo.osImage,
      cpuCapacity: item.status.capacity.cpu,
      memCapacity: item.status.capacity.memory,
    }));
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}
