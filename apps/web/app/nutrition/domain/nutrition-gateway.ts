import type {
  CreateFoodEntryInput,
  CreateQuickEntryInput,
  DailyDiary,
  ExternalFood,
  FoodGroup,
  Food,
  FoodInput,
  MealEntry,
  MealSlot,
  BodyProfileInput,
  NutritionGoal,
  NutritionGoalInput,
  UpdateEntryInput,
} from "./nutrition";
import type { AdaptiveSuggestion, BodyWeightInput, BodyWeightLog } from "./body-weight";
import type { LogSavedMealInput, SavedMeal, SavedMealInput } from "./saved-meal";

export interface NutritionGateway {
  getGoal(): Promise<NutritionGoal>;
  updateGoal(input: NutritionGoalInput): Promise<NutritionGoal>;

  listFoods(params?: { query?: string; archived?: boolean }): Promise<Food[]>;
  createFood(input: FoodInput): Promise<Food>;
  updateFood(id: number, input: Partial<FoodInput>): Promise<Food>;
  deleteFood(id: number): Promise<void>;
  searchExternalFoods(query?: string, group?: FoodGroup): Promise<ExternalFood[]>;

  getDiary(date: string): Promise<DailyDiary>;
  getEntry(id: number): Promise<MealEntry>;
  createEntry(input: CreateFoodEntryInput | CreateQuickEntryInput): Promise<MealEntry>;
  updateEntry(id: number, input: UpdateEntryInput): Promise<MealEntry>;
  deleteEntry(id: number): Promise<void>;
  copyEntries(fromDate: string, toDate: string, mealSlot?: MealSlot): Promise<MealEntry[]>;

  listSavedMeals(): Promise<SavedMeal[]>;
  createSavedMeal(input: SavedMealInput): Promise<SavedMeal>;
  updateSavedMeal(id: number, input: SavedMealInput): Promise<SavedMeal>;
  deleteSavedMeal(id: number): Promise<void>;
  logSavedMeal(id: number, input: LogSavedMealInput): Promise<MealEntry[]>;

  listBodyWeights(params?: { days?: number; endDate?: string }): Promise<BodyWeightLog[]>;
  upsertBodyWeight(date: string, input: BodyWeightInput): Promise<BodyWeightLog>;
  deleteBodyWeight(date: string): Promise<void>;
  getAdaptiveSuggestion(date?: string): Promise<AdaptiveSuggestion>;
  setIncludeWorkoutCalories(include: boolean): Promise<void>;
  saveBodyProfile(input: BodyProfileInput): Promise<void>;
}
