import { Modal, Tabs } from "antd";
import {
  MEAL_SLOT_LABELS,
  type ExternalFood,
  type Food,
  type FoodInput,
  type MealSlot,
} from "../domain/nutrition";
import { ExternalFoodSearch } from "./external-food-search";
import { FoodForm } from "./food-form";
import { MyFoodsPicker } from "./my-foods-picker";
import { QuickAddForm } from "./quick-add-form";

type AddEntryModalProps = {
  open: boolean;
  mealSlot: MealSlot;
  foods: Food[];
  onClose: () => void;
  onLogFood: (food: Food, quantity: number) => Promise<void>;
  onQuickAdd: (values: {
    name: string;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  }) => Promise<void>;
  onCreateFoodAndLog: (input: FoodInput) => Promise<void>;
  onSearchExternal: (query?: string) => Promise<ExternalFood[]>;
  onImportExternalAndLog: (item: ExternalFood) => Promise<void>;
};

export function AddEntryModal({
  open,
  mealSlot,
  foods,
  onClose,
  onLogFood,
  onQuickAdd,
  onCreateFoodAndLog,
  onSearchExternal,
  onImportExternalAndLog,
}: AddEntryModalProps) {
  return (
    <Modal
      title={`Add to ${MEAL_SLOT_LABELS[mealSlot]}`}
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
      centered
      width={560}
    >
      <Tabs
        items={[
          {
            key: "foods",
            label: "My foods",
            children: (
              <MyFoodsPicker
                mealSlot={mealSlot}
                foods={foods}
                onLogFood={onLogFood}
                onDone={onClose}
              />
            ),
          },
          {
            key: "quick",
            label: "Quick add",
            children: (
              <QuickAddForm
                onCancel={onClose}
                onSubmit={async (values) => {
                  await onQuickAdd(values);
                  onClose();
                }}
              />
            ),
          },
          {
            key: "external",
            label: "Open Food Facts",
            children: (
              <ExternalFoodSearch
                onSearch={onSearchExternal}
                onImport={async (item) => {
                  await onImportExternalAndLog(item);
                  onClose();
                }}
              />
            ),
          },
          {
            key: "custom",
            label: "New food",
            children: (
              <FoodForm
                submitLabel="Create & add"
                onCancel={onClose}
                onSubmit={async (input) => {
                  await onCreateFoodAndLog(input);
                  onClose();
                }}
              />
            ),
          },
        ]}
      />
    </Modal>
  );
}
