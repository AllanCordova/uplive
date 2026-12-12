import type { Weekday } from "../../habits/domain/habit";
import { WEEKDAY_LABELS, WEEKDAYS } from "../../habits/domain/habit";

type HomeWeekStripProps = {
  now: Date;
  weekday: Weekday;
  plannedDays: Set<Weekday>;
};

export function HomeWeekStrip({ now, weekday, plannedDays }: HomeWeekStripProps) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {WEEKDAYS.map((day) => {
        const active = day === weekday;
        const planned = plannedDays.has(day);
        return (
          <div
            key={day}
            className={
              active
                ? "rounded-2xl bg-[#e6f4ff] px-1 py-3 text-center"
                : "rounded-2xl px-1 py-3 text-center"
            }
          >
            <div
              className={`text-xs ${active ? "font-semibold text-[#1677ff]" : "text-[rgba(0,0,0,0.45)]"}`}
            >
              {WEEKDAY_LABELS[day]}
            </div>
            <div
              className={`mt-1 text-sm ${active ? "font-semibold text-[#1677ff]" : "text-[rgba(0,0,0,0.88)]"}`}
            >
              {weekDayDate(now, day)}
            </div>
            <div className="mt-1 flex justify-center">
              <span
                className={`h-1.5 w-1.5 rounded-full ${planned ? "bg-[#69b1ff]" : "bg-transparent"}`}
                aria-label={planned ? "Workout planned" : undefined}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function weekDayDate(anchor: Date, weekday: Weekday) {
  const start = new Date(anchor);
  start.setDate(anchor.getDate() - anchor.getDay() + weekday);
  return start.getDate();
}
