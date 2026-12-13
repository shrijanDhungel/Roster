import {
  CalendarCheck,
  UserPlus,
  FileCheck,
  Clock3,
  CalendarOff,
} from "lucide-react";

const activities = [
  {
    title: "Weekly roster published",
    description: "Operations team · Sydney workplace",
    time: "10 minutes ago",
    icon: CalendarCheck,
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    title: "New employee onboarded",
    description: "Emma Wilson · Customer Service",
    time: "35 minutes ago",
    icon: UserPlus,
    color: "bg-emerald-500/10 text-emerald-600",
  },
  {
    title: "Timesheet approved",
    description: "James Taylor · Weekly timesheet",
    time: "1 hour ago",
    icon: FileCheck,
    color: "bg-violet-500/10 text-violet-600",
  },
  {
    title: "Employee clocked in",
    description: "Olivia Brown · Melbourne workplace",
    time: "2 hours ago",
    icon: Clock3,
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    title: "Leave request submitted",
    description: "Liam Davis · Annual leave",
    time: "3 hours ago",
    icon: CalendarOff,
    color: "bg-amber-500/10 text-amber-600",
  },
];

export default function RecentActivity() {
  return (
    <section className="surface-card p-5 sm:p-6">
      <div>
        <h2 className="font-semibold tracking-tight">Recent activity</h2>

        <p className="mt-1 text-xs text-muted-foreground">
          Latest workforce updates across your organisation
        </p>
      </div>

      <div className="mt-5 divide-y divide-border">
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <div
              key={activity.title}
              className="flex items-center gap-3 py-4 sm:gap-4"
            >
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${activity.color}`}
              >
                <Icon className="size-4.5" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{activity.title}</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {activity.description}
                </p>
              </div>

              <span className="shrink-0 text-right text-[10px] text-muted-foreground sm:text-xs">
                {activity.time}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
