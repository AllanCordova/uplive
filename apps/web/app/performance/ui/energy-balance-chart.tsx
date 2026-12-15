import type { EnergyDay } from "../domain/energy-balance";

type EnergyBalanceChartProps = {
  days: EnergyDay[];
};

const WIDTH = 320;
const HEIGHT = 120;

function seriesPoints(values: number[], maximum: number) {
  const step = values.length <= 1 ? WIDTH : WIDTH / (values.length - 1);
  return values
    .map((value, index) => {
      const x = index * step;
      const y = HEIGHT - (value / maximum) * (HEIGHT - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");
}

function weekdayLabel(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { weekday: "narrow" });
}

export function EnergyBalanceChart({ days }: EnergyBalanceChartProps) {
  const eaten = days.map((day) => day.eaten_kcal);
  const spent = days.map((day) => day.spent_kcal);
  const maximum = Math.max(1, ...eaten, ...spent);

  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Calories eaten and calories spent" className="h-64 w-full">
        <polyline fill="none" stroke="#007aff" strokeWidth="2.5" points={seriesPoints(eaten, maximum)} />
        <polyline fill="none" stroke="#0f172a" strokeWidth="2.5" points={seriesPoints(spent, maximum)} />
      </svg>
      <div
        className="mt-1 grid text-center text-[11px] text-[#64748b]"
        style={{ gridTemplateColumns: `repeat(${Math.max(days.length, 1)}, minmax(0, 1fr))` }}
      >
        {days.map((day) => (
          <span key={day.date}>{weekdayLabel(day.date)}</span>
        ))}
      </div>
      <figcaption className="mt-3 flex gap-4 text-xs text-[#64748b]">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-[#007aff]" />
          Calories eaten
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-[#0f172a]" />
          Calories spent
        </span>
      </figcaption>
    </figure>
  );
}
