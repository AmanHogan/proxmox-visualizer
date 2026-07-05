import { formatBytes } from "@/lib/format";
import type { MinioBucketSummary } from "@/lib/minio/client";

/**
 * MinIO bucket overview: total storage used and per-bucket breakdown.
 * @param props.buckets the bucket summaries from MinIO
 * @returns a section card, or nothing if there are no buckets
 */
export function MinioSection({ buckets }: { buckets: MinioBucketSummary[] }): React.JSX.Element | null {
  if (buckets.length === 0) return null;

  const totalBytes = buckets.reduce((sum, b) => sum + b.sizeBytes, 0);
  const totalObjects = buckets.reduce((sum, b) => sum + b.objectCount, 0);
  const largest = Math.max(...buckets.map((b) => b.sizeBytes), 1);

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-sm font-semibold">MinIO</h2>
        <span className="text-xs text-muted">
          {formatBytes(totalBytes)} across {totalObjects.toLocaleString()} objects
        </span>
      </div>

      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border text-left text-muted">
            <th className="py-1.5 font-medium">Bucket</th>
            <th className="py-1.5 font-medium text-right">Objects</th>
            <th className="py-1.5 font-medium text-right">Size</th>
            <th className="py-1.5 font-medium w-32">Usage</th>
          </tr>
        </thead>
        <tbody>
          {buckets
            .slice()
            .sort((a, b) => b.sizeBytes - a.sizeBytes)
            .map((bucket) => {
              const pct = largest > 0 ? (bucket.sizeBytes / largest) * 100 : 0;
              return (
                <tr key={bucket.name} className="border-b border-border last:border-0">
                  <td className="py-1.5 text-slate-300 font-mono">{bucket.name}</td>
                  <td className="py-1.5 text-muted text-right tabular-nums">
                    {bucket.objectCount.toLocaleString()}
                  </td>
                  <td className="py-1.5 text-slate-300 text-right tabular-nums">
                    {formatBytes(bucket.sizeBytes)}
                  </td>
                  <td className="py-1.5 pl-4">
                    <div className="h-1.5 rounded-full bg-border overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </section>
  );
}
