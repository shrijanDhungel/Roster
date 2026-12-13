import { CalendarDays, Clock3, UsersRound, FilePenLine } from "lucide-react";
import { formatMinutes, getWorkingMinutes } from "./roster-utils";
import { Shift } from "./roster-types";

export default function RosterStats({ shifts }: { shifts: Shift[] }) {
  const totalMinutes = shifts.reduce(
    (total, shift) => total + getWorkingMinutes(shift),
    0,
  );

  const openShifts = shifts.filter((shift) => !shift.employeeId).length;

  const draftShifts = shifts.filter((shift) => shift.status === "Draft").length;

  const statistics = [
    {
      title: "Total shifts",
      value: String(shifts.length),
      icon: CalendarDays,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Scheduled hours",
      value: formatMinutes(totalMinutes),
      icon: Clock3,
      color: "bg-violet-500/10 text-violet-600",
    },
    {
      title: "Open shifts",
      value: String(openShifts),
      icon: UsersRound,
      color: "bg-warning-soft text-warning-text",
    },
    {
      title: "Draft shifts",
      value: String(draftShifts),
      icon: FilePenLine,
      color: "bg-info-soft text-info-text",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statistics.map((statistic) => {
        const Icon = statistic.icon;

        return (
          <div key={statistic.title} className="surface-card p-5">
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

            <p className="mt-4 text-3xl font-semibold tracking-tight">
              {statistic.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
