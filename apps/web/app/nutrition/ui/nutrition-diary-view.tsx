import { Alert, Button, Flex } from "antd";
import { useState } from "react";
import type { NutritionServices } from "../composition";
import type { AdaptiveSuggestion, BodyWeightLog } from "../domain/body-weight";
import { MEAL_SLOTS, type DailyDiary, type Food, type MealEntry, type MealSlot, type NutritionGoalInput } from "../domain/nutrition";
import { savedMealDraftFromEntries, type SavedMeal, type SavedMealInput } from "../domain/saved-meal";
import { MacroSummaryCard } from "./macro-summary-card";
import { MealSlotCard } from "./meal-slot-card";
import { NutritionDiaryHeader } from "./nutrition-diary-header";
import { NutritionDiaryOverlays } from "./nutrition-diary-overlays";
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
        basalKcal={state.diary.basal_kcal}
        workoutNote={state.diary.workout_note}
        profileComplete={state.diary.profile_complete}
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
        onSaveBodyProfile={async (input) => {
          await services.saveBodyProfile(input);
          await state.loadDate(state.diary.date);
        }}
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

      <NutritionDiaryOverlays
        activeSlot={activeSlot}
        foods={state.foods}
        savedMeals={meals.savedMeals}
        goalOpen={goalOpen}
        goal={state.diary.goal}
        editingEntry={editingEntry}
        libraryOpen={libraryOpen}
        savedMealsOpen={savedMealsOpen}
        weightOpen={weightOpen}
        todayIso={todayIso}
        logs={weights.logs}
        suggestion={weights.suggestion}
        templateDraft={templateDraft}
        onCloseSlot={() => setActiveSlot(null)}
        onLogFood={(food, quantity) => state.logFood(activeSlot ?? "breakfast", food, quantity)}
        onLogSavedMeal={(meal, servings) =>
          meals.logSavedMeal(meal, state.diary.date, activeSlot ?? "breakfast", servings)
        }
        onQuickAdd={(values) => state.quickAdd(activeSlot ?? "breakfast", values)}
        onSearchExternal={services.searchExternalFoods}
        onImportExternalAndLog={(item, quantity) =>
          state.importExternalAndLog(activeSlot ?? "breakfast", item, quantity)
        }
        onCloseGoal={() => setGoalOpen(false)}
        onSaveGoal={handleSaveGoal}
        onCloseEntry={() => setEditingEntry(null)}
        onSaveEntry={state.updateEntryQuantity}
        onCloseLibrary={() => setLibraryOpen(false)}
        onCreateFood={state.createFood}
        onUpdateFood={state.updateFood}
        onDeleteFood={state.deleteFood}
        onImportExternal={state.importExternalFood}
        onCloseSavedMeals={() => setSavedMealsOpen(false)}
        onCreateSavedMeal={meals.createSavedMeal}
        onUpdateSavedMeal={meals.updateSavedMeal}
        onDeleteSavedMeal={meals.deleteSavedMeal}
        onCloseWeight={() => setWeightOpen(false)}
        onUpsertWeight={(date, input) => weights.upsertWeight(date, input, todayIso)}
        onDeleteWeight={(date) => weights.deleteWeight(date, todayIso)}
        onCloseTemplate={() => setTemplateDraft(null)}
        onSubmitTemplate={async (input) => {
          await meals.createSavedMeal(input);
          setTemplateDraft(null);
        }}
      />
    </Flex>
  );
}
