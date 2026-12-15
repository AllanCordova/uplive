import { Alert, Button, Flex } from "antd";
import { useState } from "react";
import type { NutritionServices } from "../composition";
import type { AdaptiveSuggestion, BodyWeightLog } from "../domain/body-weight";
import { MEAL_SLOTS, type DailyDiary, type Food, type MealEntry, type MealSlot, type NutritionGoalInput } from "../domain/nutrition";
import { savedMealDraftFromEntries, type SavedMeal, type SavedMealInput } from "../domain/saved-meal";
import { AddEntryModal } from "./add-entry-modal";
import { BodyWeightDrawer } from "./body-weight-drawer";
import { EntryPortionModal } from "./entry-portion-modal";
import { FoodLibraryDrawer } from "./food-library-drawer";
import { MacroSummaryCard } from "./macro-summary-card";
import { MealSlotCard } from "./meal-slot-card";
import { NutritionDiaryHeader } from "./nutrition-diary-header";
import { NutritionGoalModal } from "./nutrition-goal-modal";
import { SaveMealTemplateModal } from "./save-meal-template-modal";
import { SavedMealsDrawer } from "./saved-meals-drawer";
import { useBodyWeights } from "./use-body-weights";
import { useNutritionDiary } from "./use-nutrition-diary";
import { useSavedMeals } from "./use-saved-meals";

type NutritionDiaryViewProps = {
  initialDiary: DailyDiary;
  initialFoods: Food[];
  initialSavedMeals?: SavedMeal[];
  initialBodyWeights?: BodyWeightLog[];
  initialSuggestion?: AdaptiveSuggestion | null;
  todayIso: string;
  services: NutritionServices;
  onIncludeWorkoutCalories?: (include: boolean) => Promise<void>;
};

export function NutritionDiaryView({
  initialDiary,
  initialFoods,
  initialSavedMeals = [],
  initialBodyWeights = [],
  initialSuggestion = null,
  todayIso,
  services,
  onIncludeWorkoutCalories,
}: NutritionDiaryViewProps) {
  const [activeSlot, setActiveSlot] = useState<MealSlot | null>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [savedMealsOpen, setSavedMealsOpen] = useState(false);
  const [weightOpen, setWeightOpen] = useState(false);
  const [templateDraft, setTemplateDraft] = useState<SavedMealInput | null>(null);
  const [editingEntry, setEditingEntry] = useState<MealEntry | null>(null);

  const state = useNutritionDiary(initialDiary, initialFoods, services);
  const meals = useSavedMeals(initialSavedMeals, services, () => state.refreshAll());
  const weights = useBodyWeights(initialBodyWeights, initialSuggestion, services);

  const showSuggestionBanner =
    weights.suggestion?.status === "ready" &&
    weights.suggestion.delta_calories !== null &&
    Math.abs(weights.suggestion.delta_calories) >= 30;

  async function handleSaveGoal(input: NutritionGoalInput) {
    await state.saveGoal(input);
    await weights.refreshWeights(todayIso);
  }

  return (
    <Flex vertical gap={20}>
      <NutritionDiaryHeader
        date={state.diary.date}
        todayIso={todayIso}
        busy={state.busy}
        onOpenWeight={() => setWeightOpen(true)}
        onOpenSavedMeals={() => setSavedMealsOpen(true)}
        onOpenLibrary={() => setLibraryOpen(true)}
        onCopyPreviousDay={() => void state.copyFromPrevious()}
        onSelectDate={(date) => void state.loadDate(date)}
      />

      {showSuggestionBanner && weights.suggestion?.suggested_goal ? (
        <Alert
          type="info"
          showIcon
          title={`Adaptive check-in ready: ${weights.suggestion.suggested_goal.calories_target} kcal/day suggested`}
          description={weights.suggestion.reason}
          action={
            <Button size="small" type="primary" onClick={() => setWeightOpen(true)}>
              Review check-in
            </Button>
          }
        />
      ) : null}
      <MacroSummaryCard
        goal={state.diary.goal}
        totals={state.diary.totals}
        caloriesTarget={state.diary.displayed_calories_target}
        workoutKcal={state.diary.workout_kcal}
        includeWorkoutCalories={state.diary.include_workout_calories_in_target}
        onEditGoal={() => setGoalOpen(true)}
        onIncludeWorkoutCalories={
          onIncludeWorkoutCalories
            ? async (include) => {
                await onIncludeWorkoutCalories(include);
                await state.loadDate(state.diary.date);
              }
            : undefined
        }
      />
      <Flex vertical gap={14}>
        {MEAL_SLOTS.map((slot) => (
          <MealSlotCard
            key={slot}
            slot={slot}
            entries={state.diary.entries.filter((entry) => entry.meal_slot === slot)}
            busy={state.busy}
            onAdd={setActiveSlot}
            onCopySlot={(targetSlot) => void state.copyFromPrevious(targetSlot)}
            onSaveAsMeal={(targetSlot, entries) =>
              setTemplateDraft(savedMealDraftFromEntries(targetSlot, entries))
            }
            onEditPortion={setEditingEntry}
            onDelete={state.deleteEntry}
          />
        ))}
      </Flex>

      <AddEntryModal
        open={activeSlot !== null}
        mealSlot={activeSlot ?? "breakfast"}
        foods={state.foods}
        savedMeals={meals.savedMeals}
        onClose={() => setActiveSlot(null)}
        onLogFood={(food, quantity) => state.logFood(activeSlot ?? "breakfast", food, quantity)}
        onLogSavedMeal={(meal, servings) =>
          meals.logSavedMeal(meal, state.diary.date, activeSlot ?? "breakfast", servings)
        }
        onQuickAdd={(values) => state.quickAdd(activeSlot ?? "breakfast", values)}
        onSearchExternal={services.searchExternalFoods}
        onImportExternalAndLog={(item, quantity) =>
          state.importExternalAndLog(activeSlot ?? "breakfast", item, quantity)
        }
      />

      <NutritionGoalModal
        open={goalOpen}
        goal={state.diary.goal}
        onClose={() => setGoalOpen(false)}
        onSave={handleSaveGoal}
      />

      <EntryPortionModal
        entry={editingEntry}
        onClose={() => setEditingEntry(null)}
        onSave={state.updateEntryQuantity}
      />

      <FoodLibraryDrawer
        open={libraryOpen}
        foods={state.foods}
        onClose={() => setLibraryOpen(false)}
        onCreate={state.createFood}
        onUpdate={state.updateFood}
        onDelete={state.deleteFood}
        onSearchExternal={services.searchExternalFoods}
        onImportExternal={async (item) => {
          await state.importExternalFood(item);
        }}
      />

      <SavedMealsDrawer
        open={savedMealsOpen}
        savedMeals={meals.savedMeals}
        foods={state.foods}
        onClose={() => setSavedMealsOpen(false)}
        onCreate={meals.createSavedMeal}
        onUpdate={meals.updateSavedMeal}
        onDelete={meals.deleteSavedMeal}
      />

      <BodyWeightDrawer
        open={weightOpen}
        defaultDate={todayIso}
        logs={weights.logs}
        suggestion={weights.suggestion}
        onClose={() => setWeightOpen(false)}
        onUpsertWeight={(date, input) => weights.upsertWeight(date, input, todayIso)}
        onDeleteWeight={(date) => weights.deleteWeight(date, todayIso)}
        onUpdateGoal={handleSaveGoal}
      />

      <SaveMealTemplateModal
        draft={templateDraft}
        foods={state.foods}
        onClose={() => setTemplateDraft(null)}
        onSubmit={async (input) => {
          await meals.createSavedMeal(input);
          setTemplateDraft(null);
        }}
      />
    </Flex>
  );
}
