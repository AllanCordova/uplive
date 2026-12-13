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
} from "./nutrition";

export interface NutritionGateway {
  getGoal(): Promise<NutritionGoal>;
  updateGoal(input: NutritionGoalInput): Promise<NutritionGoal>;

  listFoods(params?: { query?: string; archived?: boolean }): Promise<Food[]>;
  createFood(input: FoodInput): Promise<Food>;
  updateFood(id: number, input: Partial<FoodInput>): Promise<Food>;
  deleteFood(id: number): Promise<void>;
  searchExternalFoods(query?: string): Promise<ExternalFood[]>;

  getDiary(date: string): Promise<DailyDiary>;
  createEntry(input: CreateFoodEntryInput | CreateQuickEntryInput): Promise<MealEntry>;
  updateEntry(id: number, input: UpdateEntryInput): Promise<MealEntry>;
  deleteEntry(id: number): Promise<void>;
  copyEntries(fromDate: string, toDate: string, mealSlot?: MealSlot): Promise<MealEntry[]>;
}
