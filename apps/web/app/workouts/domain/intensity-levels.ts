export type IntensityLevel = {
  value: 2 | 4 | 6 | 8 | 10;
  label: string;
  description: string;
  color: string;
  bg: string;
  border: string;
};

export const INTENSITY_LEVELS: readonly IntensityLevel[] = [
  {
    value: 2,
    label: "Easy",
    description: "Relaxed pace, full conversation effortlessly",
    color: "#16a34a",
    bg: "#f0fdf4",
    border: "#bbf7d0",
  },
  {
    value: 4,
    label: "Light",
    description: "Comfortable rhythm, talking in full sentences",
    color: "#0891b2",
    bg: "#ecfeff",
    border: "#a5f3fc",
  },
  {
    value: 6,
    label: "Moderate",
    description: "Steady challenge, short phrases only",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
  },
  {
    value: 8,
    label: "Hard",
    description: "Heavy breathing, only a few words at a time",
    color: "#ea580c",
    bg: "#fff7ed",
    border: "#fed7aa",
  },
  {
    value: 10,
    label: "All-Out",
    description: "Maximum effort, sustainable only briefly",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
  },
];

export const DEFAULT_INTENSITY = 6;

export function intensityLevelFor(value: number | null | undefined): IntensityLevel | null {
  if (value == null || !Number.isFinite(value)) return null;
  if (value <= 2) return INTENSITY_LEVELS[0];
  if (value <= 4) return INTENSITY_LEVELS[1];
  if (value <= 6) return INTENSITY_LEVELS[2];
  if (value <= 8) return INTENSITY_LEVELS[3];
  return INTENSITY_LEVELS[4];
}

export function formatIntensityLabel(value: number | null | undefined): string {
  return intensityLevelFor(value)?.label ?? "—";
}
