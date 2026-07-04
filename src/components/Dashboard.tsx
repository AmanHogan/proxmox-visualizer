"use client";

import { useEffect, useState } from "react";
import { NodeCard } from "@/components/NodeCard";
import { K3sTable } from "@/components/K3sTable";
import type { DashboardData } from "@/lib/dashboard-data";

const POLL_INTERVAL_MS = 15000;

/**
 * Client-side dashboard shell. Renders the initial server-fetched snapshot,
 * then polls `/api/dashboard` on an interval to keep the view live.
 * @param props.initialData the dashboard snapshot fetched at page render time
 * @returns the dashboard UI
 */
export function Dashboard({ initialData }: { initialData: DashboardData }): React.JSX.Element {
  const [data, setData] = useState(initialData);

  useEffect(() => {
    const interval = setInterval(() => {
      fetch("/api/dashboard")
        .then((res) => res.json() as Promise<DashboardData>)
        .then(setData)
        .catch(() => {
          // Keep showing the last known good data if a poll fails.
        });
    }, POLL_INTERVAL_MS);
    return (): void => clearInterval(interval);
  }, []);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-semibold">Proxmox Dashboard</h1>
        <p className="text-xs text-slate-400">
          Updated {new Date(data.fetchedAt).toLocaleTimeString()}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {data.nodes.map((node) => (
          <NodeCard key={node.name} node={node} />
        ))}
      </div>

      {data.k3sNodes ? <K3sTable nodes={data.k3sNodes} /> : null}
    </main>
  );
}
