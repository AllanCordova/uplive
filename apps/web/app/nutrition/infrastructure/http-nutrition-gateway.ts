import type { AxiosInstance } from "axios";
import type { NutritionGateway } from "../domain/nutrition-gateway";
import type {
  CreateFoodEntryInput,
  CreateQuickEntryInput,
  FoodGroup,
  FoodInput,
  MealSlot,
  BodyProfileInput,
  NutritionGoalInput,
  UpdateEntryInput,
} from "../domain/nutrition";
import type { BodyWeightInput } from "../domain/body-weight";
import type { LogSavedMealInput, SavedMealInput } from "../domain/saved-meal";
import {
  adaptiveSuggestionDtoSchema,
  bodyWeightLogDtoSchema,
  bodyWeightLogsDtoSchema,
} from "./body-weight-dto-schema";
import {
  dailyDiaryDtoSchema,
  externalFoodsDtoSchema,
  foodDtoSchema,
  foodsDtoSchema,
  mealEntriesDtoSchema,
  mealEntryDtoSchema,
  nutritionGoalDtoSchema,
} from "./nutrition-dto-schema";
import { savedMealDtoSchema, savedMealsDtoSchema } from "./saved-meal-dto-schema";

export class HttpNutritionGateway implements NutritionGateway {
  constructor(private readonly client: AxiosInstance) {}

  async getGoal() {
    const { data } = await this.client.get("/nutrition/goal");
    return nutritionGoalDtoSchema.parse(data);
  }

  async updateGoal(input: NutritionGoalInput) {
    const { data } = await this.client.patch("/nutrition/goal", { goal: input });
    return nutritionGoalDtoSchema.parse(data);
  }

  async listFoods(params?: { query?: string; archived?: boolean }) {
    const query: Record<string, string | boolean> = {};
    if (params?.query) query.q = params.query;
    if (params?.archived) query.archived = true;
    const { data } = await this.client.get("/foods", { params: query });
    return foodsDtoSchema.parse(data);
  }

  async createFood(input: FoodInput) {
    const { data } = await this.client.post("/foods", { food: input });
    return foodDtoSchema.parse(data);
  }

  async updateFood(id: number, input: Partial<FoodInput>) {
    const { data } = await this.client.patch(`/foods/${id}`, { food: input });
    return foodDtoSchema.parse(data);
  }

  async deleteFood(id: number) {
    await this.client.delete(`/foods/${id}`);
  }

  async searchExternalFoods(query = "", group?: FoodGroup) {
    const params: Record<string, string> = {};
    const trimmed = query.trim();
    if (trimmed) params.q = trimmed;
    if (group) params.group = group;
    const { data } = await this.client.get("/foods/search", {
      params: Object.keys(params).length > 0 ? params : undefined,
    });
    return externalFoodsDtoSchema.parse(data);
  }

  async getDiary(date: string) {
    const { data } = await this.client.get("/nutrition/diary", { params: { date } });
    return dailyDiaryDtoSchema.parse(data);
  }

  async getEntry(id: number) {
    const { data } = await this.client.get(`/nutrition/entries/${id}`);
    return mealEntryDtoSchema.parse(data);
  }

  async createEntry(input: CreateFoodEntryInput | CreateQuickEntryInput) {
    const { data } = await this.client.post("/nutrition/entries", { entry: input });
    return mealEntryDtoSchema.parse(data);
  }

  async updateEntry(id: number, input: UpdateEntryInput) {
    const { data } = await this.client.patch(`/nutrition/entries/${id}`, { entry: input });
    return mealEntryDtoSchema.parse(data);
  }

  async deleteEntry(id: number) {
    await this.client.delete(`/nutrition/entries/${id}`);
  }

  async copyEntries(fromDate: string, toDate: string, mealSlot?: MealSlot) {
    const payload: { from_date: string; to_date: string; meal_slot?: MealSlot } = {
      from_date: fromDate,
      to_date: toDate,
    };
    if (mealSlot) payload.meal_slot = mealSlot;
    const { data } = await this.client.post("/nutrition/entries/copy", payload);
    return mealEntriesDtoSchema.parse(data);
  }

  async listSavedMeals() {
    const { data } = await this.client.get("/saved_meals");
    return savedMealsDtoSchema.parse(data);
  }

  async createSavedMeal(input: SavedMealInput) {
    const { data } = await this.client.post("/saved_meals", { saved_meal: input });
    return savedMealDtoSchema.parse(data);
  }

  async updateSavedMeal(id: number, input: SavedMealInput) {
    const { data } = await this.client.patch(`/saved_meals/${id}`, { saved_meal: input });
    return savedMealDtoSchema.parse(data);
  }

  async deleteSavedMeal(id: number) {
    await this.client.delete(`/saved_meals/${id}`);
  }

  async logSavedMeal(id: number, input: LogSavedMealInput) {
    const { data } = await this.client.post(`/saved_meals/${id}/log`, input);
    return mealEntriesDtoSchema.parse(data);
  }

  async listBodyWeights(params?: { days?: number; endDate?: string }) {
    const query: Record<string, string | number> = {};
    if (params?.days) query.days = params.days;
    if (params?.endDate) query.end_date = params.endDate;
    const { data } = await this.client.get("/nutrition/body_weights", { params: query });
    return bodyWeightLogsDtoSchema.parse(data);
  }

  async upsertBodyWeight(date: string, input: BodyWeightInput) {
    const { data } = await this.client.put(`/nutrition/body_weights/${date}`, {
      body_weight: input,
    });
    return bodyWeightLogDtoSchema.parse(data);
  }

  async deleteBodyWeight(date: string) {
    await this.client.delete(`/nutrition/body_weights/${date}`);
  }

  async setIncludeWorkoutCalories(include: boolean) {
    await this.client.patch("/performance/settings", {
      settings: { include_workout_calories_in_target: include },
    });
  }

  async saveBodyProfile(input: BodyProfileInput) {
    await this.client.patch("/performance/settings", { settings: input });
  }

  async getAdaptiveSuggestion(date?: string) {
    const { data } = await this.client.get("/nutrition/adaptive_suggestion", {
      params: date ? { date } : undefined,
    });
    return adaptiveSuggestionDtoSchema.parse(data);
  }
}
