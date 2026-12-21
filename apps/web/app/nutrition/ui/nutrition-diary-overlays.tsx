import type { AdaptiveSuggestion, BodyWeightInput, BodyWeightLog } from "../domain/body-weight";
import type { ExternalFood, Food, FoodGroup, FoodInput, MealEntry, MealSlot, NutritionGoal, NutritionGoalInput } from "../domain/nutrition";
import type { SavedMeal, SavedMealInput } from "../domain/saved-meal";
import { AddEntryModal } from "./add-entry-modal";
import { BodyWeightDrawer } from "./body-weight-drawer";
import { EntryPortionModal } from "./entry-portion-modal";
import { FoodLibraryDrawer } from "./food-library-drawer";
import { NutritionGoalModal } from "./nutrition-goal-modal";
import { SaveMealTemplateModal } from "./save-meal-template-modal";
import { SavedMealsDrawer } from "./saved-meals-drawer";

type NutritionDiaryOverlaysProps = {
  activeSlot: MealSlot | null;
  foods: Food[];
  savedMeals: SavedMeal[];
  goalOpen: boolean;
  goal: NutritionGoal;
  editingEntry: MealEntry | null;
  libraryOpen: boolean;
  savedMealsOpen: boolean;
  weightOpen: boolean;
  todayIso: string;
  logs: BodyWeightLog[];
  suggestion: AdaptiveSuggestion | null;
  templateDraft: SavedMealInput | null;
  onCloseSlot: () => void;
  onLogFood: (food: Food, quantity: number) => Promise<void>;
  onLogSavedMeal: (meal: SavedMeal, servings: number) => Promise<void>;
  onQuickAdd: (values: { name: string; calories: number; protein_g: number; carbs_g: number; fat_g: number }) => Promise<void>;
  onSearchExternal: (query?: string, group?: FoodGroup) => Promise<ExternalFood[]>;
  onImportExternalAndLog: (item: ExternalFood, quantity?: number) => Promise<void>;
  onCloseGoal: () => void;
  onSaveGoal: (input: NutritionGoalInput) => Promise<void>;
  onCloseEntry: () => void;
  onSaveEntry: (entry: MealEntry, quantity: number) => Promise<void>;
  onCloseLibrary: () => void;
  onCreateFood: (input: FoodInput) => Promise<void>;
  onUpdateFood: (id: number, input: FoodInput) => Promise<void>;
  onDeleteFood: (id: number) => Promise<void>;
  onImportExternal: (item: ExternalFood) => Promise<unknown>;
  onCloseSavedMeals: () => void;
  onCreateSavedMeal: (input: SavedMealInput) => Promise<void>;
  onUpdateSavedMeal: (id: number, input: SavedMealInput) => Promise<void>;
  onDeleteSavedMeal: (id: number) => Promise<void>;
  onCloseWeight: () => void;
  onUpsertWeight: (date: string, input: BodyWeightInput) => Promise<void>;
  onDeleteWeight: (date: string) => Promise<void>;
  onCloseTemplate: () => void;
  onSubmitTemplate: (input: SavedMealInput) => Promise<void>;
};

export function NutritionDiaryOverlays(props: NutritionDiaryOverlaysProps) {
  return (
    <>
      <AddEntryModal
        open={props.activeSlot !== null}
        mealSlot={props.activeSlot ?? "breakfast"}
        foods={props.foods}
        savedMeals={props.savedMeals}
        onClose={props.onCloseSlot}
        onLogFood={props.onLogFood}
        onLogSavedMeal={props.onLogSavedMeal}
        onQuickAdd={props.onQuickAdd}
        onSearchExternal={props.onSearchExternal}
        onImportExternalAndLog={props.onImportExternalAndLog}
      />
      <NutritionGoalModal open={props.goalOpen} goal={props.goal} onClose={props.onCloseGoal} onSave={props.onSaveGoal} />
      <EntryPortionModal entry={props.editingEntry} onClose={props.onCloseEntry} onSave={props.onSaveEntry} />
      <FoodLibraryDrawer
        open={props.libraryOpen}
        foods={props.foods}
        onClose={props.onCloseLibrary}
        onCreate={props.onCreateFood}
        onUpdate={props.onUpdateFood}
        onDelete={props.onDeleteFood}
        onSearchExternal={props.onSearchExternal}
        onImportExternal={async (item) => {
          await props.onImportExternal(item);
        }}
      />
      <SavedMealsDrawer
        open={props.savedMealsOpen}
        savedMeals={props.savedMeals}
        foods={props.foods}
        onClose={props.onCloseSavedMeals}
        onCreate={props.onCreateSavedMeal}
        onUpdate={props.onUpdateSavedMeal}
        onDelete={props.onDeleteSavedMeal}
      />
      <BodyWeightDrawer
        open={props.weightOpen}
        defaultDate={props.todayIso}
        logs={props.logs}
        suggestion={props.suggestion}
        onClose={props.onCloseWeight}
        onUpsertWeight={props.onUpsertWeight}
        onDeleteWeight={props.onDeleteWeight}
        onUpdateGoal={props.onSaveGoal}
      />
      <SaveMealTemplateModal
        draft={props.templateDraft}
        foods={props.foods}
        onClose={props.onCloseTemplate}
        onSubmit={props.onSubmitTemplate}
      />
    </>
  );
}
