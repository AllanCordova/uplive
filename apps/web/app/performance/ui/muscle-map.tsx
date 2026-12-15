import type { MuscleRegion, StimulusLevel, StrengthProgress } from "../domain/strength-progress";
import { MuscleFigure } from "./muscle-figure";

const FILL: Record<StimulusLevel, string> = {
  neutral: "#d5dbe3",
  low: "#93c5fd",
  mid: "#3b82f6",
  high: "#007aff",
};

type MuscleMapProps = {
  muscles: StrengthProgress["muscles"];
};

export function MuscleMap({ muscles }: MuscleMapProps) {
  return (
    <div className="grid h-full min-h-[32rem] gap-4 lg:grid-cols-[minmax(0,1fr)_11rem] lg:items-center">
      <div role="img" aria-label="Recent muscle stimulus" className="h-full min-h-[32rem]">
        <MuscleFigure muscles={muscles} />
      </div>
      <ul className="m-0 grid grid-cols-2 gap-x-4 gap-y-2 p-0 text-sm text-slate-600 lg:grid-cols-1">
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
