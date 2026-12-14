import { App } from "antd";
import { useState } from "react";
import type { NutritionServices } from "../composition";
import type { MealSlot } from "../domain/nutrition";
import type { SavedMeal, SavedMealInput } from "../domain/saved-meal";

export function useSavedMeals(
  initialSavedMeals: SavedMeal[],
  services: NutritionServices,
  onDiaryChanged: () => Promise<void>,
) {
  const { message } = App.useApp();
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>(initialSavedMeals);

  async function refreshSavedMeals() {
    setSavedMeals(await services.listSavedMeals());
  }

  async function createSavedMeal(input: SavedMealInput) {
    await services.createSavedMeal(input);
    await refreshSavedMeals();
    message.success("Saved meal created");
  }

  async function updateSavedMeal(id: number, input: SavedMealInput) {
    await services.updateSavedMeal(id, input);
    await refreshSavedMeals();
    message.success("Saved meal updated");
  }

  async function deleteSavedMeal(id: number) {
    await services.deleteSavedMeal(id);
    await refreshSavedMeals();
    message.success("Saved meal deleted");
  }

  async function logSavedMeal(meal: SavedMeal, occurredOn: string, slot: MealSlot, servings: number) {
    await services.logSavedMeal(meal.id, { occurred_on: occurredOn, meal_slot: slot, servings });
    await onDiaryChanged();
    message.success(`Logged ${meal.name}`);
  }

  return {
    savedMeals,
    createSavedMeal,
    updateSavedMeal,
    deleteSavedMeal,
    logSavedMeal,
  };
}
