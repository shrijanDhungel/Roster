import { CalendarDays } from "lucide-react";

const employees = [
  {
    name: "Emma",
    initials: "EM",
    avatar: "bg-blue-400/15 text-blue-300",
    shifts: [1, 1, 2, 1, 0],
  },
  {
    name: "James",
    initials: "JA",
    avatar: "bg-violet-400/15 text-violet-300",
    shifts: [2, 2, 0, 1, 1],
  },
  {
    name: "Olivia",
    initials: "OL",
    avatar: "bg-emerald-400/15 text-emerald-300",
    shifts: [1, 0, 1, 2, 2],
  },
  {
    name: "Liam",
    initials: "LI",
    avatar: "bg-amber-400/15 text-amber-300",
    shifts: [3, 3, 1, 0, 1],
  },
  {
    name: "Sophie",
    initials: "SO",
    avatar: "bg-pink-400/15 text-pink-300",
    shifts: [0, 1, 2, 1, 2],
  },
];

const shiftStyles: Record<number, string> = {
  0: "bg-white/[0.035]",
  1: "border border-blue-400/20 bg-blue-400/25",
  2: "border border-emerald-400/20 bg-emerald-400/20",
  3: "border border-violet-400/20 bg-violet-400/20",
};

export default function LoginBranding() {
  return (
    <aside className="relative hidden h-dvh overflow-hidden bg-brand lg:flex lg:items-center lg:justify-center">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 size-125 rounded-full bg-blue-500/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-40 size-125 rounded-full bg-indigo-500/15 blur-[120px]"
      />

      {/* Subtle grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-size-[48px_48px] opacity-[0.025]"
      />

      {/* Roster card */}
      <div className="relative z-10 w-full max-w-2xl px-8 xl:px-12">
        <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/10 backdrop-blur-xl xl:p-8">
          {/* Card header */}
          <div className="mb-7 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-400/10">
              <CalendarDays
                className="size-5 text-blue-300"
                strokeWidth={1.8}
              />
            </div>

            <div>
              <p className="text-sm font-semibold tracking-tight text-white">
                Weekly roster
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Workforce overview
              </p>
            </div>
          </div>

          {/* Week label */}
          <div className="mb-5 flex items-center justify-between border-b border-white/[0.08] pb-4">
            <span className="text-xs font-medium text-slate-300">
              Monday — Friday
            </span>
            <span className="text-xs text-slate-500">Team schedule</span>
          </div>

          {/* Schedule */}
          <div className="space-y-3">
            {/* Day labels */}
            <div className="grid grid-cols-[minmax(90px,1.2fr)_repeat(5,minmax(0,1fr))] gap-2">
              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Team
              </span>

              {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => (
                <span
                  key={day}
                  className="text-center text-[10px] font-medium uppercase tracking-wider text-slate-500"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Employee rows */}
            {employees.map((employee) => (
              <div
                key={employee.name}
                className="grid grid-cols-[minmax(90px,1.2fr)_repeat(5,minmax(0,1fr))] items-center gap-2"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${employee.avatar}`}
                  >
                    {employee.initials}
                  </div>

                  <span className="truncate text-xs font-medium text-slate-300">
                    {employee.name}
                  </span>
                </div>

                {employee.shifts.map((shift, index) => (
                  <div
                    key={index}
                    className={`h-9 rounded-lg transition-colors ${shiftStyles[shift]}`}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/[0.08] pt-5">
            {[
              { label: "Morning", color: "bg-blue-400/70" },
              { label: "Evening", color: "bg-emerald-400/70" },
              { label: "Night", color: "bg-violet-400/70" },
              { label: "Off", color: "bg-white/10" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className={`size-2 rounded-sm ${item.color}`} />
                <span className="text-[10px] text-slate-400">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
