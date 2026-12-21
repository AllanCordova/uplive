import { PlusOutlined } from "@ant-design/icons";
import { Button, Modal, Tabs } from "antd";
import { useRef, useState } from "react";
import {
  MEAL_SLOT_LABELS,
  type ExternalFood,
  type Food,
  type FoodGroup,
  type MealSlot,
} from "../domain/nutrition";
import type { SavedMeal } from "../domain/saved-meal";
import { ExternalFoodSearch } from "./external-food-search";
import { MyFoodsPicker } from "./my-foods-picker";
import { QuickAddForm } from "./quick-add-form";
import { SavedMealsPicker } from "./saved-meals-picker";

type AddEntryModalProps = {
  open: boolean;
  mealSlot: MealSlot;
  foods: Food[];
  savedMeals: SavedMeal[];
  onClose: () => void;
  onLogFood: (food: Food, quantity: number) => Promise<void>;
  onLogSavedMeal: (meal: SavedMeal, servings: number) => Promise<void>;
  onQuickAdd: (values: {
    name: string;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  }) => Promise<void>;
  onSearchExternal: (query?: string, group?: FoodGroup) => Promise<ExternalFood[]>;
  onImportExternalAndLog: (item: ExternalFood, quantity?: number) => Promise<void>;
};

type AddTab = "catalog" | "foods" | "saved-meals" | "quick";

export function AddEntryModal({
  open,
  mealSlot,
  foods,
  savedMeals,
  onClose,
  onLogFood,
  onLogSavedMeal,
  onQuickAdd,
  onSearchExternal,
  onImportExternalAndLog,
}: AddEntryModalProps) {
  const [activeTab, setActiveTab] = useState<AddTab>("catalog");
  const leaveQuick = useRef<(leave: () => void) => void>((leave) => leave());

  function handleClose() {
    const close = () => {
      setActiveTab("catalog");
      onClose();
    };
    if (activeTab === "quick") leaveQuick.current(close);
    else close();
  }

  return (
    <Modal
      title={`Add to ${MEAL_SLOT_LABELS[mealSlot]}`}
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
      centered
      width="min(620px, calc(100vw - 24px))"
    >
      <Tabs
        activeKey={activeTab === "quick" ? "" : activeTab}
        tabBarGutter={12}
        onChange={(key) => setActiveTab(key as AddTab)}
        tabBarExtraContent={
          <Button
            size="small"
            type={activeTab === "quick" ? "primary" : "default"}
            icon={<PlusOutlined />}
            aria-label="Quick add"
            onClick={() => setActiveTab(activeTab === "quick" ? "catalog" : "quick")}
          >
            <span className="hidden sm:inline">Quick add</span>
            <span className="sm:hidden">Quick</span>
          </Button>
        }
        items={[
          {
            key: "catalog",
            label: "Catalog",
            children:
              activeTab === "quick" ? null : (
                <ExternalFoodSearch
                  mealSlot={mealSlot}
                  actionLabel="Select"
                  onSearch={onSearchExternal}
                  onImport={async (item, quantity) => {
                    await onImportExternalAndLog(item, quantity);
                    handleClose();
                  }}
                />
              ),
          },
          {
            key: "foods",
            label: "My foods",
            children:
              activeTab === "quick" ? null : (
                <MyFoodsPicker
                  mealSlot={mealSlot}
                  foods={foods}
                  onLogFood={onLogFood}
                  onDone={handleClose}
                />
              ),
          },
          {
            key: "saved-meals",
            label: "Saved meals",
            children:
              activeTab === "quick" ? null : (
                <SavedMealsPicker
                  mealSlot={mealSlot}
                  savedMeals={savedMeals}
                  onLogSavedMeal={onLogSavedMeal}
                  onDone={handleClose}
                />
              ),
          },
        ]}
      />

      {activeTab === "quick" ? (
        <QuickAddForm
          onCancel={() => setActiveTab("catalog")}
          onBindLeave={(requestLeave) => {
            leaveQuick.current = requestLeave;
          }}
          onSubmit={async (values) => {
            await onQuickAdd(values);
            setActiveTab("catalog");
            onClose();
          }}
        />
      ) : null}
    </Modal>
  );
}
