import { Typography } from "antd";
import type { HabitHistoryDay, HabitDayStatus } from "../domain/habit-stats";

const CELL: Record<HabitDayStatus, string> = {
  completed: "bg-[#69b1ff] text-white",
  missed: "bg-[#ffccc7] text-[#a8071a]",
  skipped: "bg-transparent text-[rgba(0,0,0,0.25)]",
  pending: "bg-[#e6f4ff] text-[#1677ff] ring-1 ring-[#69b1ff]",
  upcoming: "bg-[#f5f5f5] text-[rgba(0,0,0,0.45)]",
};

type HabitMonthGridProps = {
  days: HabitHistoryDay[];
};

export function HabitMonthGrid({ days }: HabitMonthGridProps) {
  const first = days[0] ? new Date(`${days[0].date}T12:00:00`) : null;
  const pad = first ? first.getDay() : 0;

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[11px] text-[rgba(0,0,0,0.45)]">
        {["S", "M", "T", "W", "T", "F", "S"].map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: pad }).map((_, index) => (
          <div key={`pad-${index}`} />
        ))}
        {days.map((day) => {
          const date = new Date(`${day.date}T12:00:00`);
          return (
            <div
              key={day.date}
              title={`${day.date}: ${day.status}`}
              className={`flex h-8 items-center justify-center rounded-md text-xs tabular-nums ${CELL[day.status]}`}
            >
              {date.getDate()}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-[rgba(0,0,0,0.55)]">
        <Legend swatch="bg-[#69b1ff]" label="Done" />
        <Legend swatch="bg-[#ffccc7]" label="Missed" />
        <Legend swatch="bg-[#e6f4ff] ring-1 ring-[#69b1ff]" label="Today" />
        <Legend swatch="bg-[#f5f5f5]" label="Upcoming" />
        <Typography.Text type="secondary" className="!text-[11px]">
          Empty = off schedule
        </Typography.Text>
      </div>
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-2.5 w-2.5 rounded-sm ${swatch}`} />
      {label}
    </span>
  );
}
