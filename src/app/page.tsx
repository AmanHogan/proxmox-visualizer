import { Dashboard } from "@/components/Dashboard";
import { fetchDashboardData } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

/**
 * Dashboard page. Fetches the first snapshot on the server for a fast first
 * paint; the client component takes over polling from there.
 * @returns the rendered page
 */
export default async function Page(): Promise<React.JSX.Element> {
  const data = await fetchDashboardData();
  return <Dashboard initialData={data} />;
}
