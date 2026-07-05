"use client";

import { useEffect, useState } from "react";
import { NodeCard } from "@/components/NodeCard";
import { K3sTable } from "@/components/K3sTable";
import { ClusterSummary } from "@/components/ClusterSummary";
import { MinioSection } from "@/components/MinioSection";
import type { DashboardData } from "@/lib/dashboard-data";

const POLL_INTERVAL_MS = 15000;

/**
 * Client-side dashboard shell. Renders the initial server-fetched snapshot,
 * then polls `/api/dashboard` every 15s to keep the view live. If a poll
 * fails, the last good snapshot stays visible and is marked as stale.
 * @param props.initialData the dashboard snapshot fetched at page render time
 * @returns the dashboard UI
 */
export function Dashboard({ initialData }: { initialData: DashboardData }): React.JSX.Element {
  const [data, setData] = useState(initialData);
  const [stale, setStale] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      fetch("/api/dashboard")
        .then((res) => {
          if (!res.ok) throw new Error(`poll failed: ${res.status}`);
          return res.json() as Promise<DashboardData>;
        })
        .then((next) => {
          setData(next);
          setStale(false);
        })
        .catch(() => {
          // Keep showing the last known good data, but flag it as stale.
          setStale(true);
        });
    }, POLL_INTERVAL_MS);
    return (): void => clearInterval(interval);
  }, []);

  return (
    <main className="mx-auto max-w-6xl p-6 flex flex-col gap-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-lg font-semibold tracking-tight">Proxmox Dashboard</h1>
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${stale ? "bg-warn" : "bg-ok"}`}
            aria-hidden
          />
          {stale
            ? `Stale — last data ${new Date(data.fetchedAt).toLocaleTimeString()}`
            : `Updated ${new Date(data.fetchedAt).toLocaleTimeString()}`}
        </p>
      </div>

      <ClusterSummary nodes={data.nodes} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {data.nodes.map((node) => (
          <NodeCard
            key={node.name}
            node={node}
            // Each node's VM is named after the k3s node it runs (e.g. pve1 runs
            // "k3s-server"), which is how the two APIs are joined here.
            k3sNode={
              data.k3sNodes?.find((k) => node.vms.some((vm) => vm.name === k.name)) ?? null
            }
          />
        ))}
      </div>

      {data.k3sNodes && data.k3sNodes.length > 0 && (
        <K3sTable nodes={data.k3sNodes} />
      )}

      {data.minioBuckets && (
        <MinioSection buckets={data.minioBuckets} />
      )}
    </main>
  );
}
