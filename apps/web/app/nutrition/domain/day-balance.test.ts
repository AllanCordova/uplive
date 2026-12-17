import { describe, expect, it } from "vitest";
import { dayBalance } from "./day-balance";

describe("dayBalance", () => {
  it("uses resting burn alone when no exercise was estimated", () => {
    expect(
      dayBalance({
        eaten: 1500,
        basalKcal: 1780,
        workoutKcal: 0,
        workoutNote: null,
        profileComplete: true,
      }),
    ).toMatchObject({ kind: "deficit", kcal: 280, exercise: 0, exerciseKnown: true });
  });

  it("adds estimated exercise kcal to resting burn", () => {
    expect(
      dayBalance({
        eaten: 2400,
        basalKcal: 1780,
        workoutKcal: 512,
        workoutNote: null,
        profileComplete: true,
      }),
    ).toMatchObject({ kind: "surplus", kcal: 2400 - (1780 + 512), exercise: 512 });
  });

  it("keeps resting burn when exercise kcal is missing a weight", () => {
    const balance = dayBalance({
      eaten: 1780,
      basalKcal: 1780,
      workoutKcal: 0,
      workoutNote: "missing_weight",
      profileComplete: true,
    });
    expect(balance).toMatchObject({ kind: "even", kcal: 0, exerciseKnown: false });
  });

  it("asks for a profile or a weight before inventing a burn", () => {
    expect(
      dayBalance({
        eaten: 400,
        basalKcal: null,
        workoutKcal: 0,
        workoutNote: null,
        profileComplete: false,
      }).kind,
    ).toBe("need_profile");
    expect(
      dayBalance({
        eaten: 400,
        basalKcal: null,
        workoutKcal: 0,
        workoutNote: "missing_weight",
        profileComplete: true,
      }).kind,
    ).toBe("need_weight");
  });
});
