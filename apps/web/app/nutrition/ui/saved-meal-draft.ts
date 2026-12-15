import { scaleFoodPreview, type Food, type MacroTotals } from "../domain/nutrition";
import type { SavedMeal, SavedMealInput, SavedMealItemInput } from "../domain/saved-meal";

export type SavedMealDraftItem = {
  key: string;
  food_id: number | null;
  name: string;
  quantity: number;
  baseQuantity: number;
  unit: string;
  baseCalories: number;
  baseProtein: number;
  baseCarbs: number;
  baseFat: number;
};

export function buildDraftItems(
  initialMeal?: SavedMeal,
  initialDraft?: SavedMealInput,
): SavedMealDraftItem[] {
  if (initialMeal) {
    return initialMeal.items.map((item, idx) => ({
      key: `meal-${item.id}-${idx}`,
      food_id: item.food_id,
      name: item.name,
      quantity: item.quantity,
      baseQuantity: item.quantity,
      unit: item.unit,
      baseCalories: item.calories,
      baseProtein: item.protein_g,
      baseCarbs: item.carbs_g,
      baseFat: item.fat_g,
    }));
  }
  if (initialDraft) {
    return initialDraft.items.map((item, idx) => ({
      key: `draft-${idx}`,
      food_id: item.food_id ?? null,
      name: item.name ?? "Ingredient",
      quantity: item.quantity,
      baseQuantity: item.quantity,
      unit: item.unit ?? "serving",
      baseCalories: item.calories ?? 0,
      baseProtein: item.protein_g ?? 0,
      baseCarbs: item.carbs_g ?? 0,
      baseFat: item.fat_g ?? 0,
    }));
  }
  return [];
}

export function createFoodDraftItem(food: Food, sequence: number): SavedMealDraftItem {
  return {
    key: `food-${food.id}-${sequence}`,
    food_id: food.id,
    name: food.name,
    quantity: food.serving_size,
    baseQuantity: food.serving_size,
    unit: food.serving_unit,
    baseCalories: food.calories,
    baseProtein: food.protein_g,
    baseCarbs: food.carbs_g,
    baseFat: food.fat_g,
  };
}

export function computeDraftItemMacros(
  item: SavedMealDraftItem,
  foodsById: Map<number, Food>,
): MacroTotals {
  const linked = item.food_id ? foodsById.get(item.food_id) : undefined;
  if (linked) return scaleFoodPreview(linked, item.quantity);
  const ratio = item.baseQuantity > 0 && item.quantity > 0 ? item.quantity / item.baseQuantity : 0;
  return {
    calories: Math.round(item.baseCalories * ratio * 10) / 10,
    protein_g: Math.round(item.baseProtein * ratio * 10) / 10,
    carbs_g: Math.round(item.baseCarbs * ratio * 10) / 10,
    fat_g: Math.round(item.baseFat * ratio * 10) / 10,
  };
}

export function computeDraftPerServing(
  items: SavedMealDraftItem[],
  foodsById: Map<number, Food>,
  defaultServings: number,
): MacroTotals {
  const totals = items.reduce(
    (acc, item) => {
      const macros = computeDraftItemMacros(item, foodsById);
      return {
        calories: acc.calories + macros.calories,
        protein_g: acc.protein_g + macros.protein_g,
        carbs_g: acc.carbs_g + macros.carbs_g,
        fat_g: acc.fat_g + macros.fat_g,
      };
    },
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
  );
  const divisor = defaultServings > 0 ? defaultServings : 1;
  return {
    calories: Math.round((totals.calories / divisor) * 10) / 10,
    protein_g: Math.round((totals.protein_g / divisor) * 10) / 10,
    carbs_g: Math.round((totals.carbs_g / divisor) * 10) / 10,
    fat_g: Math.round((totals.fat_g / divisor) * 10) / 10,
  };
}

export function toSavedMealItemInputs(
  items: SavedMealDraftItem[],
  foodsById: Map<number, Food>,
): SavedMealItemInput[] {
  return items.map((item) => {
    if (item.food_id && foodsById.has(item.food_id)) {
      return { food_id: item.food_id, quantity: item.quantity };
    }
    const macros = computeDraftItemMacros(item, foodsById);
    return {
      food_id: null,
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      ...macros,
    };
  });
}
