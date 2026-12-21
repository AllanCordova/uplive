import type { WorkoutSession } from "./workout";

export function inProgressSession(sessions: WorkoutSession[]): WorkoutSession | null {
  return sessions.find((session) => session.status === "in_progress") ?? null;
}

export function inProgressSessionForRoutine(
  sessions: WorkoutSession[],
  routineId: number,
): WorkoutSession | null {
  return (
    sessions.find(
      (session) => session.status === "in_progress" && session.routine_id === routineId,
    ) ?? null
  );
}
