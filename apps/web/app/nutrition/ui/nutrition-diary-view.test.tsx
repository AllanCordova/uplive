import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { NutritionServices } from "../composition";
import type { DailyDiary, Food } from "../domain/nutrition";
import { NutritionDiaryView } from "./nutrition-diary-view";

const sampleFoods: Food[] = [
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

const initialDiary: DailyDiary = {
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
  basal_kcal: 2000,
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

describe("NutritionDiaryView", () => {
  it("shows daily macro summary and logs a food into Breakfast", async () => {
    const user = userEvent.setup();
    const services = makeServices();

    render(
      <AppProviders>
        <MemoryRouter>
          <NutritionDiaryView
            initialDiary={initialDiary}
            initialFoods={sampleFoods}
            todayIso="2026-12-13"
            services={services}
          />
        </MemoryRouter>
      </AppProviders>,
    );

    expect(screen.getByText("1682 kcal remaining")).toBeInTheDocument();
    expect(screen.getByText("1682 kcal deficit")).toBeInTheDocument();
    expect(screen.getByText("Grilled Chicken Breast")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Grilled Chicken Breast" })).toHaveAttribute(
      "src",
      "https://images.openfoodfacts.org/chicken.jpg",
    );

    await user.click(screen.getByRole("button", { name: "Add to Breakfast" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("tab", { name: "My foods" }));
    await user.click(within(dialog).getByRole("button", { name: /Grilled Chicken Breast/i }));
    await user.click(within(dialog).getByRole("button", { name: "Add to Breakfast" }));

    await waitFor(() => {
      expect(services.createEntry).toHaveBeenCalledWith({
        food_id: 1,
        occurred_on: "2026-12-13",
        meal_slot: "breakfast",
        quantity: 100,
      });
    });
  });

  it("copies previous day entries when Copy previous day is clicked", async () => {
    const user = userEvent.setup();
    const services = makeServices();

    render(
      <AppProviders>
        <MemoryRouter>
          <NutritionDiaryView
            initialDiary={initialDiary}
            initialFoods={sampleFoods}
            todayIso="2026-12-13"
            services={services}
          />
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: /Copy previous day/i }));

    await waitFor(() => {
      expect(services.copyEntries).toHaveBeenCalledWith("2026-12-12", "2026-12-13", undefined);
    });
  });

  it("browses Open Food Facts with images in Food library and saves a product", async () => {
    const user = userEvent.setup();
    const services = makeServices();
    const offFood = {
      external_id: "7896051166412", name: "Whey Chocolate", brand: "Growth",
      serving_size: 100, serving_unit: "g" as const,
      calories: 400, protein_g: 80, carbs_g: 10, fat_g: 4,
      image_url: "https://images.openfoodfacts.org/images/products/789/front.jpg",
    };
    vi.mocked(services.searchExternalFoods).mockResolvedValue([offFood]);
    vi.mocked(services.createFood).mockResolvedValue({
      ...sampleFoods[0], id: 2, name: offFood.name, brand: offFood.brand,
      source: "open_food_facts", external_id: offFood.external_id, image_url: offFood.image_url,
    });

    render(
      <AppProviders>
        <MemoryRouter>
          <NutritionDiaryView
            initialDiary={initialDiary}
            initialFoods={sampleFoods}
            todayIso="2026-12-13"
            services={services}
          />
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: /Food library/i }));

    await waitFor(() => {
      expect(services.searchExternalFoods).toHaveBeenCalledWith("");
      expect(screen.getByText("Whey Chocolate")).toBeInTheDocument();
    });

    const image = screen.getByRole("img", { name: "Whey Chocolate" });
    expect(image).toHaveAttribute("src", offFood.image_url);

    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(services.createFood).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Whey Chocolate",
          source: "open_food_facts",
          external_id: "7896051166412",
          image_url: offFood.image_url,
        }),
      );
    });
  });
});
