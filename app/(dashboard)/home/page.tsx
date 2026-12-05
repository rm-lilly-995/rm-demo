import { DashboardOverview } from "@/components/admin/dashboard-overview";
import { DashboardShell } from "@/components/admin/dashboard-shell";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <DashboardShell />
      <DashboardOverview />
    </div>
  );
}