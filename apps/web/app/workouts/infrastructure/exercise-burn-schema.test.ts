import { describe, expect, it } from "vitest";
import { exerciseBurnFromDto } from "./exercise-burn-schema";

describe("exerciseBurnFromDto", () => {
  it("reads today’s estimated exercise kcal", () => {
    expect(
      exerciseBurnFromDto({
        days: [{ workout_kcal: 512, workout_note: null }],
      }),
    ).toEqual({ kcal: 512, missingWeight: false });
  });

  it("does not invent a burn when weight is missing", () => {
    expect(
      exerciseBurnFromDto({
        days: [{ workout_kcal: null, workout_note: "missing_weight" }],
      }),
    ).toEqual({ kcal: null, missingWeight: true });
  });
});
