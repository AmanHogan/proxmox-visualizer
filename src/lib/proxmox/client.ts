import { Agent, fetch as undiciFetch } from "undici";
import { getConfig } from "@/lib/env";

/**
 * Proxmox nodes in this homelab use self-signed certs, so TLS verification is
 * disabled only for this dedicated agent — never process-wide.
 */
const insecureAgent = new Agent({ connect: { rejectUnauthorized: false } });

const REQUEST_TIMEOUT_MS = 5000;

/**
 * Calls a Proxmox API endpoint on a given node host and returns the parsed JSON body.
 * Throws if the request fails, times out, or returns a non-2xx status — callers treat
 * that as the node being offline/unreachable.
 *
 * Each of the 3 Proxmox hosts is an independent install (not a cluster), so each has
 * its own token secret — the shared token ID is combined with the caller-supplied
 * per-node secret rather than a single config-wide secret.
 * @param host the node's IP or hostname
 * @param path the API path, e.g. "/nodes/pve1/status"
 * @param tokenSecret this node's own API token secret
 * @returns the parsed JSON response
 */
export async function proxmoxFetch<T>(host: string, path: string, tokenSecret: string): Promise<T> {
  const { port, tokenId } = getConfig();
  const url = `https://${host}:${port}/api2/json${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await undiciFetch(url, {
      dispatcher: insecureAgent,
      signal: controller.signal,
      headers: {
        Authorization: `PVEAPIToken=${tokenId}=${tokenSecret}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Proxmox API ${path} on ${host} returned ${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}
