import { CalendarDays, ClipboardCheck, Clock3, UserRound } from "lucide-react";

const statistics = [
  {
    title: "Active Employees",
    value: "128",
    description: "Across 4 workplaces",
    icon: UserRound,
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    title: "Scheduled today",
    value: "96",
    description: "Published shifts",
    icon: CalendarDays,
    color: "bg-violet-500/10 text-violet-600",
  },
  {
    title: "Clocked in",
    value: "82",
    description: "Currently working",
    icon: Clock3,
    color: "bg-emerald-500/10 text-emerald-600",
  },
  {
    title: "Pending approvals",
    value: "12",
    description: "Requires your attention",
    icon: ClipboardCheck,
    color: "bg-amber-500/10 text-amber-600",
  },
];

export default function DashboardStats() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statistics.map((statistic) => {
        const Icon = statistic.icon;
        return (
          <div className="surface-card space-y-5 p-5" key={statistic.title}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                {statistic.title}
              </p>
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${statistic.color}`}
              >
                <Icon className="size-5" strokeWidth={1.8} />
              </div>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight">
                {statistic.value}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {statistic.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
