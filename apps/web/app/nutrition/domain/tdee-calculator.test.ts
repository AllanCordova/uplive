import { describe, expect, it } from "vitest";
import { scaleFoodPreview } from "./nutrition";
import { foodInputSchema, nutritionGoalInputSchema, quickAddEntrySchema } from "./nutrition-schemas";
import { macrosForCalories } from "./macro-split";
import { estimateNutritionTargets } from "./tdee-calculator";

describe("estimateNutritionTargets", () => {
  it("computes sensible Mifflin-St Jeor targets for lose, maintain, and gain", () => {
    const base = {
      sex: "male" as const,
      ageYears: 30,
      weightKg: 80,
      heightCm: 180,
      activity: "moderate" as const,
    };

    const maintain = estimateNutritionTargets({ ...base, direction: "maintain" });
    const lose = estimateNutritionTargets({ ...base, direction: "lose" });
    const gain = estimateNutritionTargets({ ...base, direction: "gain" });

    expect(maintain.calories_target).toBe(2760);
    expect(maintain.protein_target_g).toBe(207);
    expect(lose.calories_target).toBe(2360);
    expect(gain.calories_target).toBe(3010);
  });
});

describe("macrosForCalories", () => {
  it("rebuilds grams from the calorie target for each split", () => {
    expect(macrosForCalories(1900, "balanced")).toEqual({
      protein_target_g: 143,
      carbs_target_g: 190,
      fat_target_g: 63,
    });
    expect(macrosForCalories(1900, "high_protein")).toEqual({
      protein_target_g: 190,
      carbs_target_g: 166,
      fat_target_g: 53,
    });
    expect(macrosForCalories(1900, "high_carb")).toEqual({
      protein_target_g: 119,
      carbs_target_g: 262,
      fat_target_g: 42,
    });
  });
});

describe("scaleFoodPreview & nutrition schemas", () => {
  it("scales food macros proportionally", () => {
    const scaled = scaleFoodPreview(
      { serving_size: 100, calories: 159, protein_g: 32, carbs_g: 0, fat_g: 2.5 },
      150,
    );
    expect(scaled).toEqual({ calories: 238.5, protein_g: 48, carbs_g: 0, fat_g: 3.8 });
  });

  it("validates goal, food, and quick-add schemas", () => {
    expect(
      nutritionGoalInputSchema.safeParse({
        calories_target: 2200,
        protein_target_g: 160,
        carbs_target_g: 230,
        fat_target_g: 70,
      }).success,
    ).toBe(true);
    expect(foodInputSchema.safeParse({ name: "", serving_size: 100, serving_unit: "g", calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }).success).toBe(false);
    expect(
      quickAddEntrySchema.safeParse({ name: "Shake", calories: 200, protein_g: 30, carbs_g: 10, fat_g: 3 }).success,
    ).toBe(true);
  });
});
