import { PlusOutlined } from "@ant-design/icons";
import { Alert, Button, Flex, Form, Input, InputNumber, Select } from "antd";
import { useEffect, useMemo, useRef, useState } from "react";
import { useUnsavedChanges } from "../../components/use-unsaved-changes";
import { SavedMealFormFooter } from "./saved-meal-form-footer";
import type { Food } from "../domain/nutrition";
import { savedMealInputSchema, type SavedMeal, type SavedMealInput } from "../domain/saved-meal";
import { buildDraftItems, computeDraftItemMacros, computeDraftPerServing, createFoodDraftItem, toSavedMealItemInputs, type SavedMealDraftItem } from "./saved-meal-draft";
import { SavedMealIngredientRow } from "./saved-meal-ingredient-row";

type SavedMealFormProps = {
  foods: Food[];
  initialMeal?: SavedMeal;
  initialDraft?: SavedMealInput;
  submitLabel: string;
  onSubmit: (input: SavedMealInput) => Promise<void>;
  onCancel: () => void;
  onBindLeave?: (requestLeave: (leave: () => void) => void) => void;
};

export function SavedMealForm({
  foods,
  initialMeal,
  initialDraft,
  submitLabel,
  onSubmit,
  onCancel,
  onBindLeave,
}: SavedMealFormProps) {
  const [name, setName] = useState(initialMeal?.name ?? initialDraft?.name ?? "");
  const [notes, setNotes] = useState(initialMeal?.notes ?? initialDraft?.notes ?? "");
  const [defaultServings, setDefaultServings] = useState(
    initialMeal?.default_servings ?? initialDraft?.default_servings ?? 1,
  );
  const [items, setItems] = useState<SavedMealDraftItem[]>(() =>
    buildDraftItems(initialMeal, initialDraft),
  );
  const [selectedFoodId, setSelectedFoodId] = useState<number | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const seqRef = useRef(0);
  const leave = useUnsavedChanges();

  useEffect(() => {
    onBindLeave?.(leave.requestLeave);
  }, [leave.requestLeave, onBindLeave]);

  const foodsById = useMemo(() => new Map(foods.map((food) => [food.id, food])), [foods]);
  const perServing = useMemo(
    () => computeDraftPerServing(items, foodsById, defaultServings),
    [items, foodsById, defaultServings],
  );

  function addFoodIngredient() {
    if (!selectedFoodId) return;
    const food = foodsById.get(selectedFoodId);
    if (!food) return;
    seqRef.current += 1;
    leave.touch();
    setItems((prev) => [...prev, createFoodDraftItem(food, seqRef.current)]);
    setSelectedFoodId(undefined);
  }

  function moveItem(index: number, delta: number) {
    const next = index + delta;
    if (next < 0 || next >= items.length) return;
    leave.touch();
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(next, 0, moved);
      return copy;
    });
  }

  async function handleSubmit() {
    const parsed = savedMealInputSchema.safeParse({
      name,
      notes: notes.trim() || null,
      default_servings: defaultServings,
      items: toSavedMealItemInputs(items, foodsById),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your saved meal fields");
      throw new Error("Check your saved meal fields");
    }
    setSubmitting(true);
    setError(null);
    try {
      leave.markClean();
      await onSubmit(parsed.data);
    } catch (err) {
      leave.touch();
      setError(err instanceof Error ? err.message : "Could not save meal");
      throw err;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Form layout="vertical" noValidate onFinish={() => void handleSubmit().catch(() => undefined)}>
      {error ? <Alert type="error" showIcon message={error} className="!mb-3" /> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <Form.Item label="Meal name" className="sm:col-span-2 !mb-3" required>
          <Input
            placeholder="e.g. Post-workout shake"
            value={name}
            onChange={(event) => {
              leave.touch();
              setName(event.target.value);
            }}
          />
        </Form.Item>
        <Form.Item label="Default servings" className="!mb-3" required>
          <InputNumber
            min={0.25}
            step={0.5}
            value={defaultServings}
            className="!w-full"
            aria-label="Default servings"
            onChange={(value) => {
              leave.touch();
              setDefaultServings(Number(value) || 0);
            }}
          />
        </Form.Item>
      </div>

      <Form.Item label="Notes (optional)" className="!mb-3">
        <Input
          placeholder="Prep notes or serving tips"
          value={notes}
          onChange={(event) => {
            leave.touch();
            setNotes(event.target.value);
          }}
        />
      </Form.Item>

      <Form.Item label="Ingredients" className="!mb-3" required>
        <Flex gap={8} className="!mb-2.5">
          <Select
            showSearch
            allowClear
            placeholder="Add a food from your library…"
            value={selectedFoodId}
            className="min-w-0 flex-1"
            optionFilterProp="label"
            options={foods.map((food) => ({
              value: food.id,
              label: `${food.name} (${food.serving_size}${food.serving_unit} · ${Math.round(food.calories)} kcal)`,
            }))}
            onChange={(value) => setSelectedFoodId(value)}
          />
          <Button icon={<PlusOutlined />} disabled={!selectedFoodId} onClick={addFoodIngredient}>
            Add
          </Button>
        </Flex>

        <Flex vertical gap={6} className="max-h-52 overflow-y-auto">
          {items.map((item, index) => (
            <SavedMealIngredientRow
              key={item.key}
              item={item}
              macros={computeDraftItemMacros(item, foodsById)}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              onChangeQuantity={(quantity) => {
                leave.touch();
                setItems((prev) => prev.map((row) => (row.key === item.key ? { ...row, quantity } : row)));
              }}
              onMoveUp={() => moveItem(index, -1)}
              onMoveDown={() => moveItem(index, 1)}
              onRemove={() => {
                leave.touch();
                setItems((prev) => prev.filter((row) => row.key !== item.key));
              }}
            />
          ))}
        </Flex>
      </Form.Item>

      <SavedMealFormFooter perServing={perServing} submitting={submitting} submitLabel={submitLabel} leaveOpen={leave.open} onCancel={() => leave.requestLeave(onCancel)} onKeep={leave.keepEditing} onDiscard={leave.discard} onSave={() => void leave.saveAndLeave(handleSubmit)} />
    </Form>
  );
}
