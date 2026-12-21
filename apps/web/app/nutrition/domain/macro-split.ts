export const MACRO_SPLITS = ["balanced", "high_protein", "high_carb"] as const;

export type MacroSplit = (typeof MACRO_SPLITS)[number];

export const MACRO_SPLIT_OPTIONS: Array<{ value: MacroSplit; label: string }> = [
  { value: "balanced", label: "Balanced" },
  { value: "high_protein", label: "High protein" },
  { value: "high_carb", label: "High carb" },
];

const SHARES: Record<MacroSplit, { protein: number; fat: number }> = {
  balanced: { protein: 0.3, fat: 0.3 },
  high_protein: { protein: 0.4, fat: 0.25 },
  high_carb: { protein: 0.25, fat: 0.2 },
};

export type MacroGrams = {
  protein_target_g: number;
  carbs_target_g: number;
  fat_target_g: number;
};

/** Protein and fat take their share. Carbs use the calories left so the grams match the target. */
export function macrosForCalories(calories: number, split: MacroSplit): MacroGrams {
  const kcal = Math.max(0, Math.round(calories));
  const share = SHARES[split];
  const protein = Math.round((kcal * share.protein) / 4);
  const fat = Math.round((kcal * share.fat) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { protein_target_g: protein, carbs_target_g: carbs, fat_target_g: fat };
}
