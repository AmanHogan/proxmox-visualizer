import { NextResponse } from "next/server";
import { fetchDashboardData } from "@/lib/dashboard-data";

/**
 * Returns a fresh dashboard snapshot. Polled by the client to refresh the UI
 * without a full page reload.
 * @returns the dashboard data as JSON
 */
export async function GET(): Promise<NextResponse> {
  const data = await fetchDashboardData();
  return NextResponse.json(data);
}
