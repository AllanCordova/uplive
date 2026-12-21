import { api } from "../lib/api-client";
import type { NutritionGateway } from "./domain/nutrition-gateway";
import type {
  BodyProfileInput,
  CreateFoodEntryInput,
  CreateQuickEntryInput,
  DailyDiary,
  ExternalFood,
  Food,
  FoodGroup,
  FoodInput,
  MealEntry,
  MealSlot,
  NutritionGoal,
  NutritionGoalInput,
  UpdateEntryInput,
} from "./domain/nutrition";
import type { AdaptiveSuggestion, BodyWeightInput, BodyWeightLog } from "./domain/body-weight";
import type { LogSavedMealInput, SavedMeal, SavedMealInput } from "./domain/saved-meal";
import { HttpNutritionGateway } from "./infrastructure/http-nutrition-gateway";

export type NutritionServices = {
  getGoal: () => Promise<NutritionGoal>;
  updateGoal: (input: NutritionGoalInput) => Promise<NutritionGoal>;
  listFoods: (params?: { query?: string; archived?: boolean }) => Promise<Food[]>;
  createFood: (input: FoodInput) => Promise<Food>;
  updateFood: (id: number, input: Partial<FoodInput>) => Promise<Food>;
  deleteFood: (id: number) => Promise<void>;
  searchExternalFoods: (query?: string, group?: FoodGroup) => Promise<ExternalFood[]>;
  getDiary: (date: string) => Promise<DailyDiary>;
  getEntry: (id: number) => Promise<MealEntry>;
  createEntry: (input: CreateFoodEntryInput | CreateQuickEntryInput) => Promise<MealEntry>;
  updateEntry: (id: number, input: UpdateEntryInput) => Promise<MealEntry>;
  deleteEntry: (id: number) => Promise<void>;
  copyEntries: (fromDate: string, toDate: string, mealSlot?: MealSlot) => Promise<MealEntry[]>;
  listSavedMeals: () => Promise<SavedMeal[]>;
  createSavedMeal: (input: SavedMealInput) => Promise<SavedMeal>;
  updateSavedMeal: (id: number, input: SavedMealInput) => Promise<SavedMeal>;
  deleteSavedMeal: (id: number) => Promise<void>;
  logSavedMeal: (id: number, input: LogSavedMealInput) => Promise<MealEntry[]>;
  listBodyWeights: (params?: { days?: number; endDate?: string }) => Promise<BodyWeightLog[]>;
  upsertBodyWeight: (date: string, input: BodyWeightInput) => Promise<BodyWeightLog>;
  deleteBodyWeight: (date: string) => Promise<void>;
  getAdaptiveSuggestion: (date?: string) => Promise<AdaptiveSuggestion>;
  setIncludeWorkoutCalories: (include: boolean) => Promise<void>;
  saveBodyProfile: (input: BodyProfileInput) => Promise<void>;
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
    searchExternalFoods: (query, group) => gateway.searchExternalFoods(query, group),
    getDiary: (date) => gateway.getDiary(date),
    getEntry: (id) => gateway.getEntry(id),
    createEntry: (input) => gateway.createEntry(input),
    updateEntry: (id, input) => gateway.updateEntry(id, input),
    deleteEntry: (id) => gateway.deleteEntry(id),
    copyEntries: (fromDate, toDate, mealSlot) => gateway.copyEntries(fromDate, toDate, mealSlot),
    listSavedMeals: () => gateway.listSavedMeals(),
    createSavedMeal: (input) => gateway.createSavedMeal(input),
    updateSavedMeal: (id, input) => gateway.updateSavedMeal(id, input),
    deleteSavedMeal: (id) => gateway.deleteSavedMeal(id),
    logSavedMeal: (id, input) => gateway.logSavedMeal(id, input),
    listBodyWeights: (params) => gateway.listBodyWeights(params),
    upsertBodyWeight: (date, input) => gateway.upsertBodyWeight(date, input),
    deleteBodyWeight: (date) => gateway.deleteBodyWeight(date),
    getAdaptiveSuggestion: (date) => gateway.getAdaptiveSuggestion(date),
    setIncludeWorkoutCalories: (include) => gateway.setIncludeWorkoutCalories(include),
    saveBodyProfile: (input) => gateway.saveBodyProfile(input),
  };
}

export const nutritionServices = createNutritionServices();
