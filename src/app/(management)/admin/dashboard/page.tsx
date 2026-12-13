import type { Metadata } from "next";

import DashboardStats from "@/features/dashboard/dashboard-stats";
import PendingApprovals from "@/features/dashboard/pending-approvals";
import RecentActivity from "@/features/dashboard/recent-activity";
import WorkforceChart from "@/features/dashboard/workfoce-chart";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Roasterly workforce management dashboard.",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-primary">ADMIN WORKSPACE</p>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Dashboard overview
          </h1>

          <p className="text-sm text-muted-foreground">
            Monitor your workforce operations at a glance.
          </p>
        </div>

        <span className="status-info">Production organisation</span>
      </div>

      {/* Workforce statistics */}
      <DashboardStats />

      {/* Workforce operations */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <WorkforceChart />
        </div>

        <PendingApprovals />
      </div>

      {/* Recent activity */}
      <RecentActivity />
    </div>
  );
}
