import { describe, expect, it } from "vitest";
import type { WorkoutSession } from "./workout";
import { filterSessionHistory, pageOf } from "./session-history";

function session(id: number, name: string, date: string, kind: WorkoutSession["exercises"][number]["activity_kind"]): WorkoutSession {
  return {
    id,
    routine_id: null,
    linked_habit_id: null,
    habit_incremented: false,
    name,
    status: "completed",
    occurred_on: date,
    started_at: `${date}T10:00:00Z`,
    completed_at: `${date}T11:00:00Z`,
    created_at: `${date}T10:00:00Z`,
    updated_at: `${date}T11:00:00Z`,
    exercises: [
      {
        id,
        exercise_id: id,
        exercise_name: name,
        activity_kind: kind,
        measure_kind: kind === "strength" ? "weight_reps" : "intensity_duration",
        supports_distance: false,
        position: 0,
        previous: null,
        sets: [],
      },
    ],
  };
}

const sessions = [
  session(1, "Soccer", "2026-12-16", "sport"),
  session(2, "Push", "2026-12-15", "strength"),
  session(3, "Running", "2026-12-10", "cardio"),
];

describe("filterSessionHistory", () => {
  it("keeps the category and the date range, then pages the result", () => {
    const sport = filterSessionHistory(sessions, { activity: null, category: "sport", from: "2026-12-12", to: "2026-12-16" });
    expect(sport.map((row) => row.name)).toEqual(["Soccer"]);
    expect(pageOf(sessions, 2, 2).map((row) => row.id)).toEqual([3]);
  });
});
