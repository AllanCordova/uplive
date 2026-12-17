import { Flex, Typography } from "antd";
import type { BodyWeightLog } from "../domain/body-weight";

type WeightTrendChartProps = {
  logs: BodyWeightLog[];
};

const WIDTH = 360;
const HEIGHT = 120;
const PAD_X = 12;
const PAD_Y = 14;

export function WeightTrendChart({ logs }: WeightTrendChartProps) {
  if (logs.length < 2) {
    return (
      <div className="rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] px-4 py-6 text-center">
        <Typography.Text type="secondary" className="!text-xs">
          Log at least 2 weigh-ins to plot your smoothed weight trend.
        </Typography.Text>
      </div>
    );
  }

  const values = logs.flatMap((log) => [log.weight_kg, log.trend_kg ?? log.weight_kg]);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const spread = Math.max(maxVal - minVal, 0.5);
  const low = minVal - spread * 0.15;
  const high = maxVal + spread * 0.15;

  const firstTs = Date.parse(logs[0].occurred_on);
  const lastTs = Date.parse(logs[logs.length - 1].occurred_on);
  const timeSpan = Math.max(lastTs - firstTs, 1);

  function xFor(iso: string) {
    const ratio = (Date.parse(iso) - firstTs) / timeSpan;
    return PAD_X + ratio * (WIDTH - PAD_X * 2);
  }

  function yFor(kg: number) {
    const ratio = (kg - low) / (high - low);
    return HEIGHT - PAD_Y - ratio * (HEIGHT - PAD_Y * 2);
  }

  const trendPoints = logs
    .map((log) => `${xFor(log.occurred_on).toFixed(1)},${yFor(log.trend_kg ?? log.weight_kg).toFixed(1)}`)
    .join(" ");

  return (
    <div className="rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] p-3">
      <Flex align="center" justify="space-between" className="mb-1.5">
        <Typography.Text type="secondary" className="!text-[11px] tabular-nums">
          Range: {minVal.toFixed(1)} – {maxVal.toFixed(1)} kg
        </Typography.Text>
        <Flex align="center" gap={10}>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#64748b]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#94a3b8]" /> Scale
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8a6232]">
            <span className="inline-block h-0.5 w-3 rounded-full bg-[#8a6232]" /> Trend
          </span>
        </Flex>
      </Flex>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-32 w-full"
        role="img"
        aria-label="Body weight and smoothed EMA trend chart"
      >
        <polyline
          fill="none"
          stroke="#8a6232"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={trendPoints}
        />
        {logs.map((log) => (
          <circle
            key={log.id}
            cx={xFor(log.occurred_on)}
            cy={yFor(log.weight_kg)}
            r="3.2"
            fill="#64748b"
            fillOpacity="0.6"
          />
        ))}
      </svg>

      <Flex justify="space-between" className="mt-1">
        <Typography.Text type="secondary" className="!text-[10px] tabular-nums">
          {logs[0].occurred_on}
        </Typography.Text>
        <Typography.Text type="secondary" className="!text-[10px] tabular-nums">
          {logs[logs.length - 1].occurred_on}
        </Typography.Text>
      </Flex>
    </div>
  );
}
