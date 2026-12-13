const workforceHours = [
  { day: "Mon", scheduled: 420, worked: 402 },
  { day: "Tue", scheduled: 460, worked: 445 },
  { day: "Wed", scheduled: 440, worked: 421 },
  { day: "Thu", scheduled: 480, worked: 465 },
  { day: "Fri", scheduled: 450, worked: 430 },
  { day: "Sat", scheduled: 280, worked: 268 },
  { day: "Sun", scheduled: 220, worked: 210 },
];

export default function WorkforceChart() {
  const maximum = 500;

  return (
    <section className="surface-card min-w-0 p-5 sm:p-6">
      {/* Chart heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold tracking-tight">Workforce hours</h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Scheduled versus actual working hours
          </p>
        </div>

        <span className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground">
          Sample week
        </span>
      </div>

      {/* Legend */}
      <div className="my-6 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-primary" />

          <span className="text-xs text-muted-foreground">Scheduled</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-primary/35" />

          <span className="text-xs text-muted-foreground">Worked</span>
        </div>
      </div>

      {/* Chart */}
      <div className="flex gap-3">
        {/* Y-axis */}
        <div
          aria-hidden="true"
          className="flex h-56 flex-col justify-between pb-1 text-[10px] text-muted-foreground"
        >
          <span>500h</span>
          <span>375h</span>
          <span>250h</span>
          <span>125h</span>
          <span>0h</span>
        </div>

        <div className="relative min-w-0 flex-1">
          {/* Grid lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 flex h-56 flex-col justify-between"
          >
            {[0, 1, 2, 3, 4].map((line) => (
              <div
                key={line}
                className="border-t border-dashed border-border"
              />
            ))}
          </div>

          {/* Bars */}
          <div className="relative grid grid-cols-7 gap-1 sm:gap-4">
            {workforceHours.map((item) => (
              <div key={item.day} className="min-w-0">
                <div
                  role="img"
                  aria-label={`${item.day}: ${item.scheduled} scheduled hours, ${item.worked} worked hours`}
                  className="flex h-56 items-end justify-center gap-1 sm:gap-1.5"
                >
                  <div
                    title={`${item.scheduled} scheduled hours`}
                    className="w-full max-w-6 rounded-t-md bg-primary"
                    style={{
                      height: `${(item.scheduled / maximum) * 100}%`,
                    }}
                  />

                  <div
                    title={`${item.worked} worked hours`}
                    className="w-full max-w-6 rounded-t-md bg-primary/35"
                    style={{
                      height: `${(item.worked / maximum) * 100}%`,
                    }}
                  />
                </div>

                <p className="mt-3 text-center text-[10px] text-muted-foreground sm:text-xs">
                  {item.day}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
