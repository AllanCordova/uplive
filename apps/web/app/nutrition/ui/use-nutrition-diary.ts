import { App } from "antd";
import { useState } from "react";
import type { NutritionServices } from "../composition";
import {
  MEAL_SLOT_LABELS,
  type DailyDiary,
  type ExternalFood,
  type Food,
  type FoodInput,
  type MealEntry,
  type MealSlot,
  type NutritionGoalInput,
} from "../domain/nutrition";

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return date.toISOString().slice(0, 10);
}

export function useNutritionDiary(
  initialDiary: DailyDiary,
  initialFoods: Food[],
  services: NutritionServices,
) {
  const { message } = App.useApp();
  const [diary, setDiary] = useState<DailyDiary>(initialDiary);
  const [foods, setFoods] = useState<Food[]>(initialFoods);
  const [busy, setBusy] = useState(false);

  async function refreshAll(date = diary.date) {
    const [nextDiary, nextFoods] = await Promise.all([
      services.getDiary(date),
      services.listFoods(),
    ]);
    setDiary(nextDiary);
    setFoods(nextFoods);
  }

  async function loadDate(date: string) {
    setBusy(true);
    try {
      setDiary(await services.getDiary(date));
    } finally {
      setBusy(false);
    }
  }

  async function saveGoal(input: NutritionGoalInput) {
    await services.updateGoal(input);
    setDiary(await services.getDiary(diary.date));
    message.success("Targets updated");
  }

  async function copyFromPrevious(mealSlot?: MealSlot) {
    const previousDate = shiftIsoDate(diary.date, -1);
    setBusy(true);
    try {
      const copied = await services.copyEntries(previousDate, diary.date, mealSlot);
      if (copied.length === 0) {
        message.info(
          mealSlot
            ? `Nothing logged for ${MEAL_SLOT_LABELS[mealSlot]} on ${previousDate} to copy`
            : `Nothing logged on ${previousDate} to copy`,
        );
      } else {
        await refreshAll();
        message.success(`Copied ${copied.length} ${copied.length === 1 ? "entry" : "entries"}`);
      }
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Could not copy entries");
    } finally {
      setBusy(false);
    }
  }

  async function logFood(slot: MealSlot, food: Food, quantity: number) {
    await services.createEntry({
      food_id: food.id,
      occurred_on: diary.date,
      meal_slot: slot,
      quantity,
    });
    await refreshAll();
  }

  async function quickAdd(
    slot: MealSlot,
    values: { name: string; calories: number; protein_g: number; carbs_g: number; fat_g: number },
  ) {
    await services.createEntry({ occurred_on: diary.date, meal_slot: slot, ...values });
    await refreshAll();
  }

  async function createFoodAndLog(slot: MealSlot, input: FoodInput) {
    const food = await services.createFood(input);
    await services.createEntry({
      food_id: food.id,
      occurred_on: diary.date,
      meal_slot: slot,
      quantity: food.serving_size,
    });
    await refreshAll();
  }

  async function importExternalFood(item: ExternalFood) {
    const food = await services.createFood({
      name: item.name,
      brand: item.brand,
      serving_size: item.serving_size,
      serving_unit: item.serving_unit,
      calories: item.calories,
      protein_g: item.protein_g,
      carbs_g: item.carbs_g,
      fat_g: item.fat_g,
      source: "open_food_facts",
      external_id: item.external_id,
      image_url: item.image_url,
    });
    await refreshAll();
    message.success("Food saved to your library");
    return food;
  }

  async function importExternalAndLog(slot: MealSlot, item: ExternalFood, quantity?: number) {
    const food = await services.createFood({
      name: item.name,
      brand: item.brand,
      serving_size: item.serving_size,
      serving_unit: item.serving_unit,
      calories: item.calories,
      protein_g: item.protein_g,
      carbs_g: item.carbs_g,
      fat_g: item.fat_g,
      source: "open_food_facts",
      external_id: item.external_id,
      image_url: item.image_url,
    });
    await services.createEntry({
      food_id: food.id,
      occurred_on: diary.date,
      meal_slot: slot,
      quantity: quantity && quantity > 0 ? quantity : food.serving_size,
    });
    await refreshAll();
  }

  async function updateEntryQuantity(entry: MealEntry, quantity: number) {
    await services.updateEntry(entry.id, { quantity });
    await refreshAll();
  }

  async function deleteEntry(entryId: number) {
    await services.deleteEntry(entryId);
    await refreshAll();
  }

  async function createFood(input: FoodInput) {
    await services.createFood(input);
    await refreshAll();
    message.success("Food saved");
  }

  async function updateFood(id: number, input: FoodInput) {
    await services.updateFood(id, input);
    await refreshAll();
    message.success("Food updated");
  }

  async function deleteFood(id: number) {
    await services.deleteFood(id);
    await refreshAll();
    message.success("Food deleted");
  }

  return {
    diary,
    foods,
    busy,
    refreshAll,
    loadDate,
    saveGoal,
    copyFromPrevious,
    logFood,
    quickAdd,
    createFoodAndLog,
    importExternalFood,
    importExternalAndLog,
    updateEntryQuantity,
    deleteEntry,
    createFood,
    updateFood,
    deleteFood,
  };
}
