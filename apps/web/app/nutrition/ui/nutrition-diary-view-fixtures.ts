import { vi } from "vitest";
import type { NutritionServices } from "../composition";
import type { DailyDiary, Food } from "../domain/nutrition";

export const sampleFoods: Food[] = [
  {
    id: 1,
    name: "Grilled Chicken Breast",
    brand: null,
    serving_size: 100,
    serving_unit: "g",
    calories: 159,
    protein_g: 32,
    carbs_g: 0,
    fat_g: 2.5,
    source: "starter",
    external_id: null,
    image_url: null,
    archived: false,
    recent: true,
    created_at: "2026-12-13T00:00:00Z",
    updated_at: "2026-12-13T00:00:00Z",
  },
];

export const initialDiary: DailyDiary = {
  date: "2026-12-13",
  goal: {
    calories_target: 2000,
    protein_target_g: 150,
    carbs_target_g: 200,
    fat_target_g: 65,
    updated_at: "2026-12-13T00:00:00Z",
  },
  totals: { calories: 318, protein_g: 64, carbs_g: 0, fat_g: 5 },
  workout_kcal: 0,
  basal_kcal: 1773,
  workout_note: null,
  profile_complete: true,
  include_workout_calories_in_target: false,
  displayed_calories_target: 2000,
  entries: [
    {
      id: 10,
      food_id: 1,
      occurred_on: "2026-12-13",
      meal_slot: "lunch",
      name: "Grilled Chicken Breast",
      image_url: "https://images.openfoodfacts.org/chicken.jpg",
      quantity: 200,
      unit: "g",
      calories: 318,
      protein_g: 64,
      carbs_g: 0,
      fat_g: 5,
      position: 0,
      created_at: "2026-12-13T12:00:00Z",
      updated_at: "2026-12-13T12:00:00Z",
    },
  ],
};

export function makeDiaryServices(): NutritionServices {
  return {
    getGoal: vi.fn().mockResolvedValue(initialDiary.goal),
    updateGoal: vi.fn().mockResolvedValue(initialDiary.goal),
    listFoods: vi.fn().mockResolvedValue(sampleFoods),
    createFood: vi.fn(),
    updateFood: vi.fn(),
    deleteFood: vi.fn(),
    searchExternalFoods: vi.fn().mockResolvedValue([]),
    getDiary: vi.fn().mockResolvedValue(initialDiary),
    getEntry: vi.fn().mockResolvedValue(initialDiary.entries[0]),
    createEntry: vi.fn().mockResolvedValue(initialDiary.entries[0]),
    updateEntry: vi.fn().mockResolvedValue(initialDiary.entries[0]),
    deleteEntry: vi.fn().mockResolvedValue(undefined),
    copyEntries: vi.fn().mockResolvedValue([initialDiary.entries[0]]),
    listSavedMeals: vi.fn().mockResolvedValue([]),
    createSavedMeal: vi.fn(),
    updateSavedMeal: vi.fn(),
    deleteSavedMeal: vi.fn(),
    logSavedMeal: vi.fn().mockResolvedValue([]),
    listBodyWeights: vi.fn().mockResolvedValue([]),
    upsertBodyWeight: vi.fn(),
    deleteBodyWeight: vi.fn(),
    getAdaptiveSuggestion: vi.fn().mockResolvedValue(null),
    setIncludeWorkoutCalories: vi.fn().mockResolvedValue(undefined),
    saveBodyProfile: vi.fn().mockResolvedValue(undefined),
  };
}
