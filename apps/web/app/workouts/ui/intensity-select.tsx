import { Select, Typography } from "antd";
import type { CSSProperties } from "react";
import { INTENSITY_LEVELS, intensityLevelFor, type IntensityLevel } from "../domain/intensity-levels";

type IntensitySelectProps = {
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  size?: "small" | "middle" | "large";
  ariaLabel?: string;
  className?: string;
};

type IntensityStyleVars = CSSProperties & {
  "--intensity-bg": string;
  "--intensity-border": string;
  "--intensity-color": string;
  "--intensity-dot": string;
};

function SelectedLevelLabel({ level }: { level: IntensityLevel }) {
  return (
    <span className="inline-flex items-center gap-2 font-semibold" style={{ color: level.color }}>
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: level.dot }} />
      <span>{level.label}</span>
    </span>
  );
}

export function IntensitySelect({
  value,
  onChange,
  disabled = false,
  size = "middle",
  ariaLabel = "Intensity",
  className,
}: IntensitySelectProps) {
  const active = intensityLevelFor(value);
  const rootStyle: IntensityStyleVars | undefined = active
    ? {
        "--intensity-bg": active.bg,
        "--intensity-border": active.border,
        "--intensity-color": active.color,
        "--intensity-dot": active.dot,
      }
    : undefined;
  const rootClassName = ["intensity-select", active ? "intensity-select--tinted" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <Select
      size={size}
      disabled={disabled}
      value={active?.value}
      placeholder="Effort level"
      aria-label={ariaLabel}
      data-intensity-level={active?.label.toLowerCase()}
      popupMatchSelectWidth={280}
      className={rootClassName}
      style={rootStyle}
      onChange={(next) => onChange(next ?? null)}
      options={INTENSITY_LEVELS.map((level) => ({
        value: level.value,
        label: level.label,
        level,
      }))}
      labelRender={(props) => {
        const level = intensityLevelFor(typeof props.value === "number" ? props.value : null);
        return level ? <SelectedLevelLabel level={level} /> : props.label;
      }}
      optionRender={(option) => {
        const level = option.data.level as IntensityLevel;
        return (
          <div className="py-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-semibold text-[#0f172a]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: level.dot }} />
                {level.label}
              </span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums"
                style={{ color: level.color, backgroundColor: level.bg }}
              >
                {level.value}/10
              </span>
            </div>
            <Typography.Text type="secondary" className="!block !mt-0.5 !text-xs !whitespace-normal">
              {level.description}
            </Typography.Text>
          </div>
        );
      }}
    />
  );
}
