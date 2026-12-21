import { describe, expect, it } from "vitest";
import { matchesExercisePicker } from "./exercise-picker-filter";
import type { Exercise } from "./workout";

const squat: Exercise = {
  id: 1,
  name: "Bodyweight Squat",
  measure_kind: "reps_only",
  activity_kind: "strength",
  muscle_group: "legs",
  description: null,
  gif_url: null,
  supports_distance: false,
  home: true,
  custom: false,
  archived: false,
  created_at: "",
  updated_at: "",
};

describe("matchesExercisePicker", () => {
  it("keeps home exercises when the home filter is on", () => {
    expect(matchesExercisePicker(squat, { query: "", kind: "strength", homeOnly: true })).toBe(true);
    expect(
      matchesExercisePicker({ ...squat, name: "Bench Press", home: false }, { query: "", kind: "strength", homeOnly: true }),
    ).toBe(false);
  });
});
