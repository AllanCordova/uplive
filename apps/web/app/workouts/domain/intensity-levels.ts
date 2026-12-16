export type IntensityLevel = {
  value: 2 | 4 | 6 | 8 | 10;
  label: string;
  description: string;
  color: string;
  dot: string;
  bg: string;
  border: string;
};

export const INTENSITY_LEVELS: readonly IntensityLevel[] = [
  {
    value: 2,
    label: "Easy",
    description: "Relaxed pace, full conversation effortlessly",
    color: "#15803d",
    dot: "#16a34a",
    bg: "#dcfce7",
    border: "#86efac",
  },
  {
    value: 4,
    label: "Light",
    description: "Comfortable rhythm, talking in full sentences",
    color: "#0e7490",
    dot: "#0891b2",
    bg: "#cffafe",
    border: "#67e8f9",
  },
  {
    value: 6,
    label: "Moderate",
    description: "Steady challenge, short phrases only",
    color: "#b45309",
    dot: "#d97706",
    bg: "#fef3c7",
    border: "#fbbf24",
  },
  {
    value: 8,
    label: "Hard",
    description: "Heavy breathing, only a few words at a time",
    color: "#c2410c",
    dot: "#ea580c",
    bg: "#ffedd5",
    border: "#fb923c",
  },
  {
    value: 10,
    label: "All-Out",
    description: "Maximum effort, sustainable only briefly",
    color: "#b91c1c",
    dot: "#dc2626",
    bg: "#fee2e2",
    border: "#f87171",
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
