/** Small formatting helpers shared by the dashboard components. */

/**
 * Formats a byte count as a human-readable size, e.g. "12.3 GB".
 * @param bytes the byte count
 * @returns a formatted size string
 */
export function formatBytes(bytes: number): string {
  if (bytes <= 0) {
    return "0 B";
  }
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exponent);
  return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

/**
 * Formats a fraction (0-1) as a whole-number percentage string, e.g. "42%".
 * @param fraction the fraction to format
 * @returns a formatted percentage string
 */
export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

/**
 * Formats a duration in seconds as a compact "Xd Yh Zm" uptime string.
 * @param seconds the duration in seconds
 * @returns a formatted uptime string
 */
export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  parts.push(`${minutes}m`);
  return parts.join(" ");
}
