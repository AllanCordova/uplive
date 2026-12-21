import type { ActivityKind, WorkoutSession } from "./workout";

export const HISTORY_PAGE_SIZE = 8;

export type HistoryFilters = {
  activity: string | null;
  category: ActivityKind | "all";
  from: string | null;
  to: string | null;
};

export function filterSessionHistory(sessions: WorkoutSession[], filters: HistoryFilters) {
  return sessions
    .filter((session) => session.status === "completed")
    .filter((session) => matchesActivity(session, filters.activity))
    .filter((session) => filters.category === "all" || session.exercises.some((exercise) => exercise.activity_kind === filters.category))
    .filter((session) => !filters.from || session.occurred_on >= filters.from)
    .filter((session) => !filters.to || session.occurred_on <= filters.to)
    .sort((a, b) => b.occurred_on.localeCompare(a.occurred_on) || b.id - a.id);
}

function matchesActivity(session: WorkoutSession, activity: string | null) {
  return !activity || session.exercises.some((exercise) => exercise.exercise_name === activity);
}

export function pageOf<T>(items: T[], page: number, pageSize = HISTORY_PAGE_SIZE) {
  const start = (Math.max(page, 1) - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
