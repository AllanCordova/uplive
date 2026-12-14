import { describe, expect, it } from "vitest";
import {
  savedMealDraftFromEntries,
  savedMealInputSchema,
  scaleSavedMealPreview,
} from "./saved-meal";

describe("saved meal domain helpers", () => {
  it("scales per-serving preview macros cleanly for any serving multiplier", () => {
    const preview = scaleSavedMealPreview(
      { per_serving: { calories: 420, protein_g: 36, carbs_g: 44, fat_g: 10.5 } },
      1.5,
    );
    expect(preview).toEqual({
      calories: 630,
      protein_g: 54,
      carbs_g: 66,
      fat_g: 15.8,
    });
  });

  it("builds a saved meal draft from logged diary entries", () => {
    const draft = savedMealDraftFromEntries("lunch", [
      {
        id: 1,
        food_id: 4,
        occurred_on: "2026-12-14",
        meal_slot: "lunch",
        name: "Grilled Chicken",
        image_url: null,
        quantity: 150,
        unit: "g",
        calories: 240,
        protein_g: 48,
        carbs_g: 0,
        fat_g: 4.5,
        position: 0,
        created_at: "2026-12-14T12:00:00Z",
        updated_at: "2026-12-14T12:00:00Z",
      },
    ]);

    expect(draft.name).toBe("Standard lunch");
    expect(draft.default_servings).toBe(1);
    expect(draft.items).toHaveLength(1);
    expect(draft.items[0]).toMatchObject({ food_id: 4, quantity: 150, calories: 240 });
  });

  it("validates saved meal input with Zod", () => {
    expect(
      savedMealInputSchema.safeParse({
        name: "Post-workout shake",
        default_servings: 1,
        items: [{ food_id: 1, quantity: 30 }],
      }).success,
    ).toBe(true);

    expect(
      savedMealInputSchema.safeParse({
        name: "Empty meal",
        default_servings: 1,
        items: [],
      }).success,
    ).toBe(false);
  });
});
