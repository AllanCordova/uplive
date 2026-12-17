import { describe, expect, it } from "vitest";
import { buildRoutineInput, moveDraft, type ExerciseDraft } from "./routine-draft";

function draft(key: string, name: string): ExerciseDraft {
  return {
    draftKey: key,
    exercise_id: 1,
    name,
    measure_kind: "weight_reps",
    target_sets: 3,
    target_reps: 8,
    target_weight: 40,
  };
}

describe("moveDraft", () => {
  it("moves an exercise to the drop position", () => {
    const drafts = [draft("a", "Squat"), draft("b", "Lunge"), draft("c", "Calf Raise")];
    expect(moveDraft(drafts, "c", "a").map((item) => item.name)).toEqual(["Calf Raise", "Squat", "Lunge"]);
  });

  it("keeps the list when the drop target is missing", () => {
    const drafts = [draft("a", "Squat"), draft("b", "Lunge")];
    expect(moveDraft(drafts, "a", "missing")).toBe(drafts);
  });
});

describe("buildRoutineInput", () => {
  it("sends exercise order and targets without the draft key", () => {
    const input = buildRoutineInput(
      { name: "Legs", schedule_days: [1], repeats: true },
      [draft("b", "Lunge"), draft("a", "Squat")],
    );
    expect(input.exercises).toEqual([
      { exercise_id: 1, target_sets: 3, target_reps: 8, target_weight: 40 },
      { exercise_id: 1, target_sets: 3, target_reps: 8, target_weight: 40 },
    ]);
    expect(input.exercises[0]).not.toHaveProperty("draftKey");
  });
});
