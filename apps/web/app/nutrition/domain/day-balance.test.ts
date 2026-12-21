import { describe, expect, it } from "vitest";
import { dayBalance } from "./day-balance";

describe("dayBalance", () => {
  it("compares eaten calories with the daily target", () => {
    expect(
      dayBalance({
        eaten: 1895,
        caloriesTarget: 2040,
        workoutKcal: 0,
        workoutNote: null,
      }),
    ).toMatchObject({ kind: "deficit", kcal: 145, target: 2040, exercise: 0 });
  });

  it("adds estimated exercise kcal to the daily target", () => {
    expect(
      dayBalance({
        eaten: 2700,
        caloriesTarget: 2040,
        workoutKcal: 512,
        workoutNote: null,
      }),
    ).toMatchObject({ kind: "surplus", kcal: 2700 - (2040 + 512), exercise: 512 });
  });

  it("keeps the daily target when exercise kcal is missing a weight", () => {
    const balance = dayBalance({
      eaten: 2040,
      caloriesTarget: 2040,
      workoutKcal: 0,
      workoutNote: "missing_weight",
    });
    expect(balance).toMatchObject({ kind: "even", kcal: 0, exerciseKnown: false });
  });
});
