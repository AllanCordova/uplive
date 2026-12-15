import { useState } from "react";
import { MUSCLE_REGIONS, type MuscleRegion, type StimulusLevel, type StrengthProgress } from "../domain/strength-progress";

const FILL: Record<StimulusLevel, string> = { high: "#1D4ED8", mid: "#3B82F6", low: "#93C5FD", neutral: "#E2E8F0" };
const BADGE: Record<StimulusLevel, string> = {
  high: "border-blue-700/20 bg-blue-700/10 text-blue-800",
  mid: "border-blue-500/20 bg-blue-500/10 text-blue-700",
  low: "border-blue-300/50 bg-blue-200/40 text-blue-700",
  neutral: "border-slate-200 bg-slate-100 text-slate-500",
};
const LABELS: Record<MuscleRegion, string> = { chest: "Chest", back: "Back", shoulders: "Shoulders", arms: "Arms", legs: "Legs", core: "Core" };

function regionProps(id: MuscleRegion, progress: StrengthProgress, hovered: MuscleRegion | null, setHovered: (id: MuscleRegion | null) => void) {
  return {
    fill: FILL[progress.muscles[id]],
    stroke: hovered === id ? "#0F172A" : "#FFFFFF",
    strokeWidth: hovered === id ? 1.8 : 1.2,
    opacity: hovered && hovered !== id ? 0.45 : 1,
    className: "cursor-pointer transition-all duration-200",
    onMouseEnter: () => setHovered(id),
    onMouseLeave: () => setHovered(null),
  };
}

export function MuscleSilhouette({ progress }: { progress: StrengthProgress }) {
  const [hovered, setHovered] = useState<MuscleRegion | null>(null);
  const props = (id: MuscleRegion) => regionProps(id, progress, hovered, setHovered);
  const active = hovered ? progress.muscle_sets[hovered] : null;

  return (
    <div>
      <div className="mb-2 flex h-7 items-center justify-center">
        {hovered && active != null ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white tabular-nums">
            {LABELS[hovered]}<span className="text-slate-400">•</span>{active} {active === 1 ? "set" : "sets"} (7d)
          </span>
        ) : (
          <span className="text-xs text-slate-400">Hover a muscle group to inspect 7-day sets</span>
        )}
      </div>
      <div className="mx-auto grid w-full max-w-[300px] grid-cols-2 gap-4 py-2">
        <figure className="m-0 flex flex-col items-center">
          <svg viewBox="0 0 120 250" role="img" className="h-auto max-h-[210px] w-full" aria-label="Front muscle map">
            <circle cx="60" cy="22" r="13" fill="#CBD5E1" />
            <rect x="54" y="34" width="12" height="10" rx="4" fill="#CBD5E1" />
            <g {...props("shoulders")}><path d="M40 44 C30 44 25 50 24 61 L35 64 L41 48 Z" /><path d="M80 44 C90 44 95 50 96 61 L85 64 L79 48 Z" /></g>
            <g {...props("chest")}><path d="M41 46 L59 46 L59 73 C51 74 42 71 39 64 Z" /><path d="M79 46 L61 46 L61 73 C69 74 78 71 81 64 Z" /></g>
            <g {...props("core")}><rect x="44" y="75" width="32" height="44" rx="7" /></g>
            <g {...props("arms")}><path d="M24 63 L35 66 L32 95 L22 93 Z" /><path d="M22 96 L31 98 L26 128 L18 126 Z" /><path d="M96 63 L85 66 L88 95 L98 93 Z" /><path d="M98 96 L89 98 L94 128 L102 126 Z" /></g>
            <g {...props("legs")}><path d="M43 122 L59 122 L57 176 L43 176 C40 158 40 138 43 122 Z" /><path d="M44 179 L56 179 L54 232 L45 232 C42 214 42 195 44 179 Z" /><path d="M61 122 L77 122 C80 138 80 158 77 176 L63 176 Z" /><path d="M64 179 L76 179 C78 195 78 214 75 232 L66 232 Z" /></g>
          </svg>
          <figcaption className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Front</figcaption>
        </figure>
        <figure className="m-0 flex flex-col items-center">
          <svg viewBox="0 0 120 250" role="img" className="h-auto max-h-[210px] w-full" aria-label="Back muscle map">
            <circle cx="60" cy="22" r="13" fill="#CBD5E1" />
            <rect x="54" y="34" width="12" height="10" rx="4" fill="#CBD5E1" />
            <g {...props("shoulders")}><path d="M40 44 C30 44 25 50 24 61 L35 64 L41 48 Z" /><path d="M80 44 C90 44 95 50 96 61 L85 64 L79 48 Z" /></g>
            <g {...props("back")}><path d="M41 45 L79 45 L82 72 L75 102 L45 102 L38 72 Z" /><rect x="46" y="103" width="28" height="16" rx="4" /></g>
            <g {...props("arms")}><path d="M24 63 L35 66 L32 95 L22 93 Z" /><path d="M22 96 L31 98 L26 128 L18 126 Z" /><path d="M96 63 L85 66 L88 95 L98 93 Z" /><path d="M98 96 L89 98 L94 128 L102 126 Z" /></g>
            <g {...props("legs")}><path d="M43 121 L59 121 L59 144 C49 144 43 139 42 132 Z" /><path d="M61 121 L77 121 L78 132 C77 139 71 144 61 144 Z" /><path d="M43 146 L58 146 L57 177 L44 177 Z" /><path d="M62 146 L77 146 L76 177 L63 177 Z" /><path d="M44 180 L56 180 L54 232 L45 232 C42 214 42 196 44 180 Z" /><path d="M64 180 L76 180 C78 196 78 214 75 232 L66 232 Z" /></g>
          </svg>
          <figcaption className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">Back</figcaption>
        </figure>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-200" />Neutral</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-300" />Low</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />Mid</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-700" />High</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
        {MUSCLE_REGIONS.map((region) => {
          const sets = progress.muscle_sets[region];
          const level = progress.muscles[region];
          return (
            <button key={region} type="button" onMouseEnter={() => setHovered(region)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(region)} onBlur={() => setHovered(null)} className={`rounded-xl border p-2.5 text-left transition-all ${hovered === region ? "border-blue-500/40 bg-blue-50/40" : "border-slate-100 bg-slate-50/60"}`}>
              <span className="mb-1.5 flex items-center justify-between gap-1">
                <span className="text-xs font-medium text-slate-800">{LABELS[region]}</span>
                <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold capitalize ${BADGE[level]}`}>{level}</span>
              </span>
              <span className="block h-1.5 overflow-hidden rounded-full bg-slate-200/80">
                <span className="block h-full rounded-full" style={{ width: `${Math.min(sets / 8, 1) * 100}%`, backgroundColor: FILL[level] }} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
