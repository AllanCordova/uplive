import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useId } from "react";

const STEP = 0.25;
const MIN = 0.25;
const MAX = 4;

type WaterGlassProps = {
  liters: number;
  disabled: boolean;
  onChange: (liters: number) => void;
};

export function WaterGlass({ liters, disabled, onChange }: WaterGlassProps) {
  const clipId = useId().replace(/:/g, "");
  const amount = clamp(liters);
  const fill = amount / MAX;

  return (
    <div className="flex items-center justify-center gap-8">
      <div className="flex flex-col items-center gap-3">
        <svg viewBox="0 0 120 200" className="h-52 w-32" aria-hidden>
          <defs>
            <clipPath id={clipId}>
              <path d="M24 14h72l-8 158a28 28 0 0 1-56 0Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <g
              className="transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none"
              style={{ transformBox: "fill-box", transformOrigin: "center bottom", transform: `scaleY(${fill})` }}
            >
              <rect x="16" y="14" width="88" height="172" fill="#7eafc8" />
              <rect x="16" y="14" width="88" height="6" fill="#d7eef6" />
            </g>
          </g>
          <path d="M24 14h72l-8 158a28 28 0 0 1-56 0Z" fill="none" stroke="#8A6232" strokeWidth="3" />
          <path d="M32 28c8 10 8 22 0 32" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <p className="mb-0 font-serif text-2xl tabular-nums">{formatLiters(amount)} L</p>
      </div>
      <div className="flex flex-col gap-3">
        <Button
          size="large"
          className="!h-14 !w-14"
          aria-label="Add water"
          icon={<PlusOutlined />}
          disabled={disabled || amount >= MAX}
          onClick={() => onChange(clamp(amount + STEP))}
        />
        <Button
          size="large"
          className="!h-14 !w-14"
          aria-label="Remove water"
          icon={<MinusOutlined />}
          disabled={disabled || amount <= MIN}
          onClick={() => onChange(clamp(amount - STEP))}
        />
      </div>
    </div>
  );
}

function clamp(value: number) {
  const stepped = Math.round(value / STEP) * STEP;
  return Math.min(MAX, Math.max(MIN, stepped));
}

function formatLiters(value: number) {
  return String(Math.round(value * 100) / 100);
}
