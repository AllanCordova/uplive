import type { MuscleRegion, StimulusLevel, StrengthProgress } from "../domain/strength-progress";

const FILL: Record<StimulusLevel, string> = {
  neutral: "#e2e8f0",
  low: "#bfdbfe",
  mid: "#60a5fa",
  high: "#007aff",
};

const FRONT: Array<{ region: MuscleRegion; x: number; y: number; width: number; height: number }> = [
  { region: "shoulders", x: 28, y: 36, width: 64, height: 16 },
  { region: "chest", x: 40, y: 54, width: 40, height: 28 },
  { region: "core", x: 42, y: 84, width: 36, height: 28 },
  { region: "legs", x: 36, y: 114, width: 48, height: 58 },
];

type MuscleMapProps = {
  muscles: StrengthProgress["muscles"];
};

export function MuscleMap({ muscles }: MuscleMapProps) {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 220 180" className="h-44 w-56" role="img" aria-label="Recent muscle stimulus">
        <circle cx="60" cy="18" r="12" fill="#e2e8f0" />
        {FRONT.map((part) => (
          <rect
            key={part.region}
            x={part.x}
            y={part.y}
            width={part.width}
            height={part.height}
            rx="8"
            fill={FILL[muscles[part.region]]}
          >
            <title>{`${label(part.region)}: ${muscles[part.region]}`}</title>
          </rect>
        ))}
        <rect x="14" y="54" width="14" height="52" rx="8" fill={FILL[muscles.arms]} />
        <rect x="92" y="54" width="14" height="52" rx="8" fill={FILL[muscles.arms]} />
        <circle cx="160" cy="18" r="12" fill="#e2e8f0" />
        <rect x="136" y="40" width="48" height="70" rx="10" fill={FILL[muscles.back]}>
          <title>{`Back: ${muscles.back}`}</title>
        </rect>
        <text x="60" y="176" textAnchor="middle" fill="#64748b" fontSize="11">
          Front
        </text>
        <text x="160" y="176" textAnchor="middle" fill="#64748b" fontSize="11">
          Back
        </text>
      </svg>
      <ul className="m-0 grid grid-cols-2 gap-x-4 gap-y-1 p-0 text-sm text-slate-600">
        {(Object.keys(muscles) as MuscleRegion[]).map((region) => (
          <li key={region} className="flex items-center gap-2 capitalize">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: FILL[muscles[region]] }} />
            {label(region)} · {muscles[region]}
          </li>
        ))}
      </ul>
    </div>
  );
}

function label(region: MuscleRegion) {
  return region.charAt(0).toUpperCase() + region.slice(1);
}
