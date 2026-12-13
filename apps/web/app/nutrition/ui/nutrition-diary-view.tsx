import { CopyOutlined, LeftOutlined, RightOutlined, UnorderedListOutlined } from "@ant-design/icons";
import { Button, Flex, Typography } from "antd";
import { useState } from "react";
import type { NutritionServices } from "../composition";
import { MEAL_SLOTS, type DailyDiary, type Food, type MealSlot } from "../domain/nutrition";
import { AddEntryModal } from "./add-entry-modal";
import { FoodLibraryDrawer } from "./food-library-drawer";
import { MacroSummaryCard } from "./macro-summary-card";
import { MealSlotCard } from "./meal-slot-card";
import { NutritionGoalModal } from "./nutrition-goal-modal";
import { shiftIsoDate, useNutritionDiary } from "./use-nutrition-diary";

type NutritionDiaryViewProps = {
  initialDiary: DailyDiary;
  initialFoods: Food[];
  todayIso: string;
  services: NutritionServices;
};

export function NutritionDiaryView({
  initialDiary,
  initialFoods,
  todayIso,
  services,
}: NutritionDiaryViewProps) {
  const [activeSlot, setActiveSlot] = useState<MealSlot | null>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const state = useNutritionDiary(initialDiary, initialFoods, services);

  return (
    <Flex vertical gap={20}>
      <Flex align="start" justify="space-between" gap={16} wrap>
        <Flex vertical gap={4}>
          <Typography.Title level={2} className="!mb-0">
            Nutrition
          </Typography.Title>
          <Typography.Text type="secondary">
            Track daily calories and macros with fast repeat logging.
          </Typography.Text>
        </Flex>
        <Flex align="center" gap={8} wrap>
          <Button icon={<UnorderedListOutlined />} onClick={() => setLibraryOpen(true)}>
            Food library
          </Button>
          <Button
            icon={<CopyOutlined />}
            disabled={state.busy}
            onClick={() => void state.copyFromPrevious()}
          >
            Copy previous day
          </Button>
        </Flex>
      </Flex>

      <Flex align="center" justify="space-between" gap={12}>
        <Button
          icon={<LeftOutlined />}
          disabled={state.busy}
          aria-label="Previous day"
          onClick={() => void state.loadDate(shiftIsoDate(state.diary.date, -1))}
        />
        <Flex align="center" gap={8}>
          <Typography.Text strong className="!text-base tabular-nums">
            {state.diary.date === todayIso ? `Today · ${state.diary.date}` : state.diary.date}
          </Typography.Text>
          {state.diary.date !== todayIso ? (
            <Button size="small" disabled={state.busy} onClick={() => void state.loadDate(todayIso)}>
              Today
            </Button>
          ) : null}
        </Flex>
        <Button
          icon={<RightOutlined />}
          disabled={state.busy}
          aria-label="Next day"
          onClick={() => void state.loadDate(shiftIsoDate(state.diary.date, 1))}
        />
      </Flex>

      <MacroSummaryCard
        goal={state.diary.goal}
        totals={state.diary.totals}
        onEditGoal={() => setGoalOpen(true)}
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
            onUpdateQuantity={state.updateEntryQuantity}
            onDelete={state.deleteEntry}
          />
        ))}
      </Flex>

      <AddEntryModal
        open={activeSlot !== null}
        mealSlot={activeSlot ?? "breakfast"}
        foods={state.foods}
        onClose={() => setActiveSlot(null)}
        onLogFood={(food, quantity) => state.logFood(activeSlot ?? "breakfast", food, quantity)}
        onQuickAdd={(values) => state.quickAdd(activeSlot ?? "breakfast", values)}
        onCreateFoodAndLog={(input) => state.createFoodAndLog(activeSlot ?? "breakfast", input)}
        onSearchExternal={services.searchExternalFoods}
        onImportExternalAndLog={(item) =>
          state.importExternalAndLog(activeSlot ?? "breakfast", item)
        }
      />

      <NutritionGoalModal
        open={goalOpen}
        goal={state.diary.goal}
        onClose={() => setGoalOpen(false)}
        onSave={state.saveGoal}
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
    </Flex>
  );
}
