export type SportMilestone = {
  id: number;
  activity_name: string;
  title: string;
  distance_km: number | null;
  duration_seconds: number | null;
  status: "open" | "completed";
  completed_on: string | null;
};

export type SportSession = {
  id: number;
  occurred_on: string;
  duration_seconds: number;
  distance_km: number;
};

export type SportActivity = {
  name: string;
  hours: number;
  level: number;
  sessions: SportSession[];
  milestones: SportMilestone[];
};

export type SportPractice = {
  activities: SportActivity[];
  activity_names: string[];
};

export type SportMilestoneInput = {
  activity_name: string;
  title: string;
  distance_km?: number | null;
  duration_seconds?: number | null;
};

export function formatPractice(level: number, hours: number) {
  const rounded = Math.round(hours * 10) / 10;
  const shown = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `Level ${level} · ${shown} h`;
}

export function hoursUntilNextLevel(level: number, hours: number) {
  return Math.max(0, Math.round(((level + 1) ** 2 - hours) * 10) / 10);
}

export function sportDetailPath(name: string) {
  return `/performance/sports/${encodeURIComponent(name)}`;
}

export function sessionHistoryPath(activity?: string) {
  if (!activity) return "/workouts/history";
  return `/workouts/history?activity=${encodeURIComponent(activity)}`;
}
