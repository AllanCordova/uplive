import { describe, expect, it } from "vitest";
import type { Routine } from "../domain/workout";
import { plannedWeekdays, scheduledToday } from "./routine-schedule";

function routine(partial: Partial<Routine>): Routine {
  return {
    id: 1,
    name: "Push",
    notes: null,
    cover_url: null,
    position: 0,
    archived: false,
    schedule_days: [1, 3, 5],
    repeats: true,
    habit_id: null,
    exercises: [],
    created_at: "2026-12-12T00:00:00Z",
    updated_at: "2026-12-12T00:00:00Z",
    ...partial,
  };
}

describe("routine schedule", () => {
  it("treats an empty repeating schedule as every day", () => {
    expect(scheduledToday(routine({ schedule_days: [] }), 2)).toBe(true);
    expect(plannedWeekdays([routine({ schedule_days: [] })]).size).toBe(7);
  });

  it("marks only the assigned weekdays", () => {
    const days = plannedWeekdays([routine({ schedule_days: [1, 4] })]);
    expect([...days].sort()).toEqual([1, 4]);
    expect(scheduledToday(routine({ schedule_days: [1, 4] }), 1)).toBe(true);
    expect(scheduledToday(routine({ schedule_days: [1, 4] }), 2)).toBe(false);
  });
});
