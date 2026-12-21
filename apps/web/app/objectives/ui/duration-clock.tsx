import { useState } from "react";

type ClockMode = "hour" | "minute";

type DurationClockProps = {
  minutes: number;
  maxMinutes: number;
  disabled?: boolean;
  onChange: (minutes: number) => void;
};

const MINUTE_TICKS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export function DurationClock({ minutes, maxMinutes, disabled, onChange }: DurationClockProps) {
  const [mode, setMode] = useState<ClockMode>("hour");
  const total = clamp(minutes, maxMinutes);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  const hourTicks = Array.from({ length: Math.floor(maxMinutes / 60) + 1 }, (_, hour) => hour);
  const activeMinute = MINUTE_TICKS.reduce((nearest, tick) => (
    Math.abs(tick - mins) < Math.abs(nearest - mins) ? tick : nearest
  ));
  const ticks = mode === "hour" ? hourTicks : MINUTE_TICKS;
  const handIndex = mode === "hour" ? hours : MINUTE_TICKS.indexOf(activeMinute);
  const hand = polar(handIndex, ticks.length, 68);

  function pick(tick: number) {
    if (disabled) return;
    const next = mode === "hour" ? tick * 60 + (tick >= Math.floor(maxMinutes / 60) ? 0 : mins) : hours * 60 + tick;
    onChange(clamp(next, maxMinutes));
    if (mode === "hour") setMode("minute");
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-baseline gap-2">
        <button
          type="button"
          className={`border-0 bg-transparent p-0 font-serif text-4xl tabular-nums ${mode === "hour" ? "text-[#8a6232]" : "text-slate-400"}`}
          onClick={() => setMode("hour")}
        >
          {hours}h
        </button>
        <button
          type="button"
          className={`border-0 bg-transparent p-0 font-serif text-4xl tabular-nums ${mode === "minute" ? "text-[#8a6232]" : "text-slate-400"}`}
          onClick={() => setMode("minute")}
        >
          {String(mins).padStart(2, "0")}m
        </button>
      </div>
      <svg viewBox="0 0 200 200" className="h-56 w-56 select-none" role="img" aria-label="Duration clock">
        <circle cx="100" cy="100" r="92" fill="#f7f3ea" stroke="#e6dcc8" strokeWidth="2" />
        <line x1="100" y1="100" x2={hand.x} y2={hand.y} stroke="#8a6232" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="100" r="5" fill="#8a6232" />
        {ticks.map((tick, index) => {
          const point = polar(index, ticks.length, 72);
          const active = mode === "hour" ? tick === hours : tick === activeMinute;
          return (
            <g key={`${mode}-${tick}`} className="cursor-pointer" onClick={() => pick(tick)}>
              <circle cx={point.x} cy={point.y} r={active ? 16 : 14} fill={active ? "#8a6232" : "transparent"} />
              <text
                x={point.x}
                y={point.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="text-[13px] font-medium"
                fill={active ? "#ffffff" : "rgba(0,0,0,0.75)"}
              >
                {mode === "hour" ? tick : String(tick).padStart(2, "0")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function polar(index: number, total: number, radius: number) {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return { x: 100 + radius * Math.cos(angle), y: 100 + radius * Math.sin(angle) };
}

function clamp(minutes: number, maxMinutes: number) {
  return Math.min(maxMinutes, Math.max(0, minutes));
}
