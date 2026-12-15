import { useState } from "react";
import type { EnergyDay } from "../domain/energy-balance";

type ChartDay = { day: string; fullDay: string; eaten: number | null; spent: number | null };

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WIDTH = 620;
const HEIGHT = 270;
const PAD = { top: 20, right: 16, bottom: 34, left: 42 };

function chartDays(days: EnergyDay[], today: string): ChartDay[] {
  return days.map((day) => {
    const date = new Date(`${day.date}T00:00:00`);
    const upcoming = day.date > today;
    return {
      day: WEEKDAYS[date.getDay()].slice(0, 1),
      fullDay: WEEKDAYS[date.getDay()],
      eaten: upcoming ? null : day.eaten_kcal,
      spent: upcoming ? null : day.spent_kcal,
    };
  });
}

export function EnergyBalanceChart({ days, today, dailyTarget }: { days: EnergyDay[]; today: string; dailyTarget: number }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const points = chartDays(days, today);
  const peak = Math.max(dailyTarget, ...points.flatMap((day) => [day.eaten ?? 0, day.spent ?? 0]), 1000);
  const maximum = Math.max(3000, Math.ceil(peak / 1000) * 1000);
  const ticks = [0, maximum / 3, (maximum * 2) / 3, maximum];
  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const column = plotW / Math.max(points.length, 1);
  const yFor = (value: number) => PAD.top + plotH - (Math.min(value, maximum) / maximum) * plotH;
  const active = hovered == null ? null : points[hovered];

  return (
    <div className="relative w-full select-none">
      <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-600" />Calories eaten</span>
        <span className="inline-flex items-center gap-2"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-800" />Calories spent</span>
        <span className="inline-flex items-center gap-2"><span className="inline-block w-4 border-t-2 border-dashed border-slate-400" />Daily target ({dailyTarget.toLocaleString()} kcal)</span>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full overflow-visible" role="img" aria-label="Weekly calories eaten versus spent grouped bar chart">
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={yFor(tick)} y2={yFor(tick)} stroke={tick === 0 ? "#CBD5E1" : "#F1F5F9"} strokeWidth={tick === 0 ? 1.2 : 1} />
            <text x={PAD.left - 10} y={yFor(tick) + 4} textAnchor="end" fill="#94a3b8" fontSize="11">{tick === 0 ? "0" : `${Math.round(tick / 1000)}k`}</text>
          </g>
        ))}
        {dailyTarget > 0 ? <line x1={PAD.left} x2={WIDTH - PAD.right} y1={yFor(dailyTarget)} y2={yFor(dailyTarget)} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 5" /> : null}
        {points.map((day, index) => {
          const center = PAD.left + index * column + column / 2;
          const eaten = day.eaten ?? 0;
          const spent = day.spent ?? 0;
          const hasData = day.eaten != null && day.spent != null;
          const eatenH = hasData ? (Math.min(eaten, maximum) / maximum) * plotH : 0;
          const spentH = hasData ? (Math.min(spent, maximum) / maximum) * plotH : 0;
          const dim = hovered != null && hovered !== index ? 0.55 : 1;
          return (
            <g key={`${day.fullDay}-${index}`} onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(null)}>
              <rect x={PAD.left + index * column + 4} y={PAD.top} width={column - 8} height={plotH} rx={8} fill={hovered === index ? "#F1F5F9" : "transparent"} />
              {hasData && eaten > 0 ? <rect data-series="eaten" data-date={days[index].date} x={center - 20.5} y={PAD.top + plotH - eatenH} width={18} height={Math.max(eatenH, 2)} rx={4} fill="#2563EB" opacity={dim} /> : null}
              {hasData && spent > 0 ? <rect data-series="spent" data-date={days[index].date} x={center + 2.5} y={PAD.top + plotH - spentH} width={18} height={Math.max(spentH, 2)} rx={4} fill="#1E293B" opacity={dim} /> : null}
              <text x={center} y={HEIGHT - 10} textAnchor="middle" fill={hovered === index ? "#0f172a" : hasData ? "#475569" : "#94a3b8"} fontSize="12">{day.day}</text>
            </g>
          );
        })}
      </svg>
      {active ? (
        <div className="pointer-events-none absolute top-16 z-20 min-w-40 -translate-x-1/2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-xs text-white shadow-xl" style={{ left: `${(((hovered ?? 0) + 0.5) / points.length) * 100}%` }}>
          <div className="mb-1.5 flex items-center justify-between gap-3 font-semibold">
            <span>{active.fullDay}</span>
            {active.eaten == null ? <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">Upcoming</span> : null}
          </div>
          {active.eaten == null ? <p className="text-[11px] text-slate-400">No data logged yet.</p> : (
            <div className="space-y-1 tabular-nums">
              <div className="flex justify-between gap-4"><span className="text-slate-400">Eaten</span><span>{active.eaten.toLocaleString()} kcal</span></div>
              <div className="flex justify-between gap-4"><span className="text-slate-400">Spent</span><span>{active.spent?.toLocaleString()} kcal</span></div>
              <div className="mt-1 flex justify-between gap-4 border-t border-slate-800 pt-1">
                <span>{(active.spent ?? 0) >= active.eaten ? "Net deficit" : "Net surplus"}</span>
                <span className="font-semibold text-emerald-400">{Math.abs((active.spent ?? 0) - active.eaten).toLocaleString()} kcal</span>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
