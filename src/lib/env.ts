/** Server-only config for the Proxmox nodes and optional k3s cluster this dashboard watches. */

export interface ProxmoxNodeConfig {
  name: string;
  host: string;
  tokenSecret: string;
}

export interface MinioConfig {
  endpoint: string;
  accessKey: string;
  secretKey: string;
}

export interface DashboardConfig {
  nodes: ProxmoxNodeConfig[];
  port: number;
  tokenId: string;
  k3s: { apiUrl: string; token: string } | null;
  minio: MinioConfig | null;
}

interface ParsedNodeRef {
  name: string;
  host: string;
}

/**
 * Parses `PROXMOX_NODES` (format: `name:host,name:host,...`) into name/host pairs.
 * @param raw the raw env var value
 * @returns parsed node name/host pairs
 */
function parseNodeRefs(raw: string): ParsedNodeRef[] {
  return raw
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0)
    .map((entry) => {
      const [name, host] = entry.split(":").map((part) => part.trim());
      if (!name || !host) {
        throw new Error(`Invalid PROXMOX_NODES entry "${entry}", expected "name:host"`);
      }
      return { name, host };
    });
}

/**
 * These 3 Proxmox hosts are independent installs, not a cluster, so each has its own
 * token secret: `PROXMOX_TOKEN_SECRET_<NAME>` (name uppercased), e.g. `PROXMOX_TOKEN_SECRET_PVE1`.
 * @param refs the parsed node name/host pairs
 * @returns node configs with each node's own token secret attached
 */
function resolveNodeSecrets(refs: ParsedNodeRef[]): ProxmoxNodeConfig[] {
  const missing: string[] = [];
  const nodes = refs.map(({ name, host }) => {
    const envKey = `PROXMOX_TOKEN_SECRET_${name.toUpperCase()}`;
    const tokenSecret = process.env[envKey];
    if (!tokenSecret) {
      missing.push(envKey);
    }
    return { name, host, tokenSecret: tokenSecret ?? "" };
  });

  if (missing.length > 0) {
    throw new Error(`Missing per-node token secret env var(s): ${missing.join(", ")}`);
  }
  return nodes;
}

let cached: DashboardConfig | null = null;

/**
 * Reads and validates the env vars this app needs, caching the result.
 * @returns the parsed dashboard config
 */
export function getConfig(): DashboardConfig {
  if (cached) {
    return cached;
  }

  const nodesRaw = process.env.PROXMOX_NODES;
  const tokenId = process.env.PROXMOX_TOKEN_ID;

  if (!nodesRaw) {
    throw new Error("Missing PROXMOX_NODES env var (format: pve1:192.168.1.210,pve2:...)");
  }
  if (!tokenId) {
    throw new Error("Missing PROXMOX_TOKEN_ID env var (format: root@pam!<tokenname>)");
  }

  const k3sApiUrl = process.env.K3S_API_URL;
  const k3sToken = process.env.K3S_API_TOKEN;

  const minioEndpoint = process.env.MINIO_ENDPOINT;
  const minioAccessKey = process.env.MINIO_ACCESS_KEY;
  const minioSecretKey = process.env.MINIO_SECRET_KEY;

  cached = {
    nodes: resolveNodeSecrets(parseNodeRefs(nodesRaw)),
    port: Number(process.env.PROXMOX_PORT ?? 8006),
    tokenId,
    k3s: k3sApiUrl && k3sToken ? { apiUrl: k3sApiUrl, token: k3sToken } : null,
    minio:
      minioEndpoint && minioAccessKey && minioSecretKey
        ? { endpoint: minioEndpoint, accessKey: minioAccessKey, secretKey: minioSecretKey }
        : null,
  };
  return cached;
}
