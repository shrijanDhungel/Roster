import { FileClock, CalendarOff, Repeat2 } from "lucide-react";

const approvals = [
  {
    title: "Timesheets",
    description: "Awaiting approval",
    count: 7,
    icon: FileClock,
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    title: "Leave requests",
    description: "Pending review",
    count: 3,
    icon: CalendarOff,
    color: "bg-amber-500/10 text-amber-600",
  },
  {
    title: "Shift exchanges",
    description: "Awaiting confirmation",
    count: 2,
    icon: Repeat2,
    color: "bg-violet-500/10 text-violet-600",
  },
];

export default function PendingApprovals() {
  return (
    <section className="surface-card p-5 sm:p-6">
      <div>
        <h2 className="font-semibold tracking-tight">Pending approvals</h2>

        <p className="mt-1 text-xs text-muted-foreground">
          Items requiring your attention
        </p>
      </div>

      <div className="mt-5 divide-y divide-border">
        {approvals.map((approval) => {
          const Icon = approval.icon;

          return (
            <div key={approval.title} className="flex items-center gap-3 py-5">
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${approval.color}`}
              >
                <Icon className="size-5" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{approval.title}</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {approval.description}
                </p>
              </div>

              <span className="rounded-lg bg-muted px-3 py-1.5 text-sm font-semibold">
                {approval.count}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-lg bg-warning-soft p-4">
        <p className="text-sm font-medium text-warning-text">
          12 items pending
        </p>

        <p className="mt-1 text-xs text-warning-text">
          Review outstanding requests to keep workforce operations up to date.
        </p>
      </div>
    </section>
  );
}
