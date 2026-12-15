import { describe, expect, it } from "vitest";
import { exerciseInputSchema } from "./exercise-input-schema";

describe("exerciseInputSchema", () => {
  it("accepts a full exercise payload and trims whitespace", () => {
    const parsed = exerciseInputSchema.parse({
      name: "  Bulgarian Split Squat  ",
      activity_kind: "strength",
      measure_kind: "weight_reps",
      muscle_group: "legs",
      description: "  Keep torso upright and control the descent.  ",
      gif_url: "  https://example.com/split-squat.gif  ",
    });

    expect(parsed).toEqual({
      name: "Bulgarian Split Squat",
      activity_kind: "strength",
      measure_kind: "weight_reps",
      muscle_group: "legs",
      description: "Keep torso upright and control the descent.",
      gif_url: "https://example.com/split-squat.gif",
    });
  });

  it("normalizes blank optional description and gif_url to null", () => {
    const parsed = exerciseInputSchema.parse({
      name: "Plank",
      activity_kind: "strength",
      measure_kind: "duration",
      muscle_group: "core",
      description: "   ",
      gif_url: "",
    });

    expect(parsed.description).toBeNull();
    expect(parsed.gif_url).toBeNull();
  });

  it("rejects empty name", () => {
    const result = exerciseInputSchema.safeParse({
      name: "   ",
      activity_kind: "strength",
      measure_kind: "weight_reps",
      muscle_group: "other",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Name is required");
    }
  });

  it("rejects non-http(s) gif_url", () => {
    for (const badUrl of ["not-a-url", "javascript:alert(1)"]) {
      const result = exerciseInputSchema.safeParse({
        name: "Jump Rope",
        activity_kind: "cardio",
        measure_kind: "intensity_duration",
        muscle_group: "other",
        gif_url: badUrl,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Enter a valid http(s) URL");
      }
    }
  });
});
