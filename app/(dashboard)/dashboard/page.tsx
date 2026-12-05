import { DashboardOverview } from "@/components/admin/dashboard-overview";
import { DashboardShell } from "@/components/admin/dashboard-shell";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const params = await searchParams;
  const range = typeof params.range === "string" ? params.range : "month";

  return (
    <div className="space-y-6">
      <DashboardShell />
      <DashboardOverview range={range} />
    </div>
  );
}