import { Agent, fetch as undiciFetch } from "undici";
import { getConfig } from "@/lib/env";
import type { K8sNodeListResponse, K8sNodeMetricsResponse, K3sNodeSummary } from "@/lib/k3s/types";

/** k3s's built-in API server also uses a self-signed cert in this homelab. */
const insecureAgent = new Agent({ connect: { rejectUnauthorized: false } });

const REQUEST_TIMEOUT_MS = 5000;

/**
 * Parses a Kubernetes CPU quantity into cores.
 * Capacity uses whole cores ("4"); metrics-server reports nanocores ("123456789n")
 * or millicores ("250m").
 * @param quantity the raw quantity string
 * @returns the value in cores
 */
export function parseCpuQuantity(quantity: string): number {
  if (quantity.endsWith("n")) return Number(quantity.slice(0, -1)) / 1e9;
  if (quantity.endsWith("u")) return Number(quantity.slice(0, -1)) / 1e6;
  if (quantity.endsWith("m")) return Number(quantity.slice(0, -1)) / 1e3;
  return Number(quantity);
}

const MEMORY_SUFFIXES: Record<string, number> = {
  Ki: 1024,
  Mi: 1024 ** 2,
  Gi: 1024 ** 3,
  Ti: 1024 ** 4,
  K: 1000,
  M: 1000 ** 2,
  G: 1000 ** 3,
  T: 1000 ** 4,
};

/**
 * Parses a Kubernetes memory quantity into bytes.
 * Node capacity and metrics usage are usually "16384Mi"-style binary quantities.
 * @param quantity the raw quantity string
 * @returns the value in bytes
 */
export function parseMemoryQuantity(quantity: string): number {
  for (const [suffix, multiplier] of Object.entries(MEMORY_SUFFIXES)) {
    if (quantity.endsWith(suffix)) {
      return Number(quantity.slice(0, -suffix.length)) * multiplier;
    }
  }
  return Number(quantity);
}

/**
 * GETs a Kubernetes API path with the configured bearer token and a timeout.
 * @param apiUrl the k3s API server base URL
 * @param path the API path, starting with "/"
 * @param token the ServiceAccount bearer token
 * @returns the parsed JSON body
 */
async function k8sFetch<T>(apiUrl: string, path: string, token: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await undiciFetch(`${apiUrl}${path}`, {
      dispatcher: insecureAgent,
      signal: controller.signal,
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      throw new Error(`k3s API returned ${response.status} for ${path}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Fetches k3s node status if `K3S_API_URL`/`K3S_API_TOKEN` are configured.
 * Also pulls live CPU/memory usage from metrics-server (the same source
 * Headlamp shows); usage fields are null if metrics-server is unreachable.
 * @returns node summaries, or `null` if the k3s integration isn't configured
 */
export async function fetchK3sNodes(): Promise<K3sNodeSummary[] | null> {
  const { k3s } = getConfig();
  if (!k3s) {
    return null;
  }

  try {
    const [nodesRes, metricsRes] = await Promise.all([
      k8sFetch<K8sNodeListResponse>(k3s.apiUrl, "/api/v1/nodes", k3s.token),
      // Metrics are best-effort: node list still renders if metrics-server is down.
      k8sFetch<K8sNodeMetricsResponse>(k3s.apiUrl, "/apis/metrics.k8s.io/v1beta1/nodes", k3s.token).catch(
        () => null,
      ),
    ]);

    const usageByNode = new Map(metricsRes?.items.map((item) => [item.metadata.name, item.usage]) ?? []);

    return nodesRes.items.map((item) => {
      const capacityCores = parseCpuQuantity(item.status.capacity.cpu);
      const usage = usageByNode.get(item.metadata.name);
      return {
        name: item.metadata.name,
        ready: item.status.conditions.some((c) => c.type === "Ready" && c.status === "True"),
        kubeletVersion: item.status.nodeInfo.kubeletVersion,
        osImage: item.status.nodeInfo.osImage,
        cpuCapacityCores: capacityCores,
        memCapacityBytes: parseMemoryQuantity(item.status.capacity.memory),
        cpuUsageFraction: usage && capacityCores > 0 ? parseCpuQuantity(usage.cpu) / capacityCores : null,
        memUsageBytes: usage ? parseMemoryQuantity(usage.memory) : null,
      };
    });
  } catch {
    return [];
  }
}
