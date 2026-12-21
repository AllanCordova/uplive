import { describe, expect, it } from "vitest";
import { inProgressSession, inProgressSessionForRoutine } from "./active-session";
import type { WorkoutSession } from "./workout";

function session(overrides: Partial<WorkoutSession>): WorkoutSession {
  return {
    id: 1,
    routine_id: 4,
    linked_habit_id: null,
    habit_incremented: false,
    name: "Push",
    status: "in_progress",
    occurred_on: "2026-12-21",
    started_at: "2026-12-21T12:00:00Z",
    completed_at: null,
    exercises: [],
    created_at: "2026-12-21T12:00:00Z",
    updated_at: "2026-12-21T12:00:00Z",
    ...overrides,
  };
}

describe("active session", () => {
  const sessions = [
    session({ id: 8, routine_id: 4, status: "completed" }),
    session({ id: 9, routine_id: 4 }),
    session({ id: 10, routine_id: 5, name: "Pull" }),
  ];

  it("finds the in-progress session for a routine", () => {
    expect(inProgressSessionForRoutine(sessions, 4)?.id).toBe(9);
    expect(inProgressSessionForRoutine(sessions, 2)).toBeNull();
  });

  it("finds any in-progress session", () => {
    expect(inProgressSession(sessions)?.id).toBe(9);
    expect(inProgressSession([session({ status: "completed" })])).toBeNull();
  });
});
