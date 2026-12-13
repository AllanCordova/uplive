import { api } from "../lib/api-client";
import type { NutritionGateway } from "./domain/nutrition-gateway";
import type {
  CreateFoodEntryInput,
  CreateQuickEntryInput,
  DailyDiary,
  ExternalFood,
  Food,
  FoodInput,
  MealEntry,
  MealSlot,
  NutritionGoal,
  NutritionGoalInput,
  UpdateEntryInput,
} from "./domain/nutrition";
import { HttpNutritionGateway } from "./infrastructure/http-nutrition-gateway";

export type NutritionServices = {
  getGoal: () => Promise<NutritionGoal>;
  updateGoal: (input: NutritionGoalInput) => Promise<NutritionGoal>;
  listFoods: (params?: { query?: string; archived?: boolean }) => Promise<Food[]>;
  createFood: (input: FoodInput) => Promise<Food>;
  updateFood: (id: number, input: Partial<FoodInput>) => Promise<Food>;
  deleteFood: (id: number) => Promise<void>;
  searchExternalFoods: (query?: string) => Promise<ExternalFood[]>;
  getDiary: (date: string) => Promise<DailyDiary>;
  createEntry: (input: CreateFoodEntryInput | CreateQuickEntryInput) => Promise<MealEntry>;
  updateEntry: (id: number, input: UpdateEntryInput) => Promise<MealEntry>;
  deleteEntry: (id: number) => Promise<void>;
  copyEntries: (fromDate: string, toDate: string, mealSlot?: MealSlot) => Promise<MealEntry[]>;
};

export function createNutritionServices(
  gateway: NutritionGateway = new HttpNutritionGateway(api),
): NutritionServices {
  return {
    getGoal: () => gateway.getGoal(),
    updateGoal: (input) => gateway.updateGoal(input),
    listFoods: (params) => gateway.listFoods(params),
    createFood: (input) => gateway.createFood(input),
    updateFood: (id, input) => gateway.updateFood(id, input),
    deleteFood: (id) => gateway.deleteFood(id),
    searchExternalFoods: (query) => gateway.searchExternalFoods(query),
    getDiary: (date) => gateway.getDiary(date),
    createEntry: (input) => gateway.createEntry(input),
    updateEntry: (id, input) => gateway.updateEntry(id, input),
    deleteEntry: (id) => gateway.deleteEntry(id),
    copyEntries: (fromDate, toDate, mealSlot) => gateway.copyEntries(fromDate, toDate, mealSlot),
  };
}

export const nutritionServices = createNutritionServices();
