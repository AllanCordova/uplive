import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { NutritionServices } from "../composition";
import type { DailyDiary, Food } from "../domain/nutrition";
import type { SavedMeal } from "../domain/saved-meal";
import { NutritionDiaryView } from "./nutrition-diary-view";

const sampleFoods: Food[] = [
  {
    id: 1,
    name: "Grilled Chicken",
    brand: null,
    serving_size: 100,
    serving_unit: "g",
    calories: 160,
    protein_g: 32,
    carbs_g: 0,
    fat_g: 3,
    source: "starter",
    external_id: null,
    image_url: null,
    archived: false,
    recent: true,
    created_at: "2026-12-14T00:00:00Z",
    updated_at: "2026-12-14T00:00:00Z",
  },
];

const sampleSavedMeal: SavedMeal = {
  id: 11,
  name: "Post-workout shake",
  notes: "Blend cold",
  default_servings: 1,
  items: [
    {
      id: 101,
      food_id: 1,
      name: "Whey Protein",
      image_url: null,
      quantity: 30,
      unit: "g",
      calories: 120,
      protein_g: 24,
      carbs_g: 3,
      fat_g: 1.5,
      position: 0,
    },
  ],
  totals: { calories: 120, protein_g: 24, carbs_g: 3, fat_g: 1.5 },
  per_serving: { calories: 120, protein_g: 24, carbs_g: 3, fat_g: 1.5 },
  created_at: "2026-12-14T00:00:00Z",
  updated_at: "2026-12-14T00:00:00Z",
};

const initialDiary: DailyDiary = {
  date: "2026-12-14",
  goal: {
    calories_target: 2000,
    protein_target_g: 150,
    carbs_target_g: 200,
    fat_target_g: 65,
    updated_at: "2026-12-14T00:00:00Z",
  },
  totals: { calories: 320, protein_g: 64, carbs_g: 0, fat_g: 6 },
  workout_kcal: 0,
  basal_kcal: null,
  workout_note: null,
  profile_complete: false,
  include_workout_calories_in_target: false,
  displayed_calories_target: 2000,
  entries: [
    {
      id: 20,
      food_id: 1,
      occurred_on: "2026-12-14",
      meal_slot: "lunch",
      name: "Grilled Chicken",
      image_url: null,
      quantity: 200,
      unit: "g",
      calories: 320,
      protein_g: 64,
      carbs_g: 0,
      fat_g: 6,
      position: 0,
      created_at: "2026-12-14T12:00:00Z",
      updated_at: "2026-12-14T12:00:00Z",
    },
  ],
};

function makeServices(): NutritionServices {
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
    copyEntries: vi.fn().mockResolvedValue([]),
    listSavedMeals: vi.fn().mockResolvedValue([sampleSavedMeal]),
    createSavedMeal: vi.fn().mockResolvedValue(sampleSavedMeal),
    updateSavedMeal: vi.fn().mockResolvedValue(sampleSavedMeal),
    deleteSavedMeal: vi.fn().mockResolvedValue(undefined),
    logSavedMeal: vi.fn().mockResolvedValue([]),
    listBodyWeights: vi.fn().mockResolvedValue([]),
    upsertBodyWeight: vi.fn(),
    deleteBodyWeight: vi.fn(),
    getAdaptiveSuggestion: vi.fn().mockResolvedValue(null),
    setIncludeWorkoutCalories: vi.fn().mockResolvedValue(undefined),
    saveBodyProfile: vi.fn().mockResolvedValue(undefined),
  };
}

describe("Saved meals flows in NutritionDiaryView", () => {
  it("logs a saved meal into Breakfast with a 1.5x serving multiplier", async () => {
    const user = userEvent.setup();
    const services = makeServices();

    render(
      <AppProviders>
        <MemoryRouter>
          <NutritionDiaryView
            initialDiary={initialDiary}
            initialFoods={sampleFoods}
            initialSavedMeals={[sampleSavedMeal]}
            todayIso="2026-12-14"
            services={services}
          />
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: "Add to Breakfast" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("tab", { name: "Saved meals" }));
    await user.click(within(dialog).getByRole("button", { name: /Post-workout shake/i }));
    await user.click(within(dialog).getByRole("button", { name: "1.5×" }));
    expect(within(dialog).getByText("180 kcal")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Add to Breakfast" }));

    await waitFor(() => {
      expect(services.logSavedMeal).toHaveBeenCalledWith(11, {
        occurred_on: "2026-12-14",
        meal_slot: "breakfast",
        servings: 1.5,
      });
    });
  });

  it("saves an existing Lunch block as a meal template in one action", async () => {
    const user = userEvent.setup();
    const services = makeServices();

    render(
      <AppProviders>
        <MemoryRouter>
          <NutritionDiaryView
            initialDiary={initialDiary}
            initialFoods={sampleFoods}
            initialSavedMeals={[sampleSavedMeal]}
            todayIso="2026-12-14"
            services={services}
          />
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: "Save Lunch as template" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Save template" }));

    await waitFor(() => {
      expect(services.createSavedMeal).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Standard lunch",
          default_servings: 1,
          items: [{ food_id: 1, quantity: 200 }],
        }),
      );
    });
  });
});
