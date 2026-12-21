import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Drawer, Empty, Flex, Input, Modal, Popconfirm, Tag, Typography } from "antd";
import { useMemo, useRef, useState } from "react";
import type { Food } from "../domain/nutrition";
import type { SavedMeal, SavedMealInput } from "../domain/saved-meal";
import { SavedMealForm } from "./saved-meal-form";

type SavedMealsDrawerProps = {
  open: boolean;
  savedMeals: SavedMeal[];
  foods: Food[];
  onClose: () => void;
  onCreate: (input: SavedMealInput) => Promise<void>;
  onUpdate: (id: number, input: SavedMealInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export function SavedMealsDrawer({
  open,
  savedMeals,
  foods,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: SavedMealsDrawerProps) {
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<SavedMeal | null>(null);
  const leaveMeal = useRef<(leave: () => void) => void>((leave) => leave());

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return savedMeals;
    return savedMeals.filter(
      (meal) =>
        meal.name.toLowerCase().includes(term) ||
        meal.items.some((item) => item.name.toLowerCase().includes(term)),
    );
  }, [savedMeals, query]);

  return (
    <>
      <Drawer
        title="Saved meals & recipes"
        open={open}
        onClose={onClose}
        size="large"
        destroyOnHidden
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
            New meal
          </Button>
        }
      >
        <Flex vertical gap={12}>
          <Input
            prefix={<SearchOutlined className="text-[#64748b]" />}
            placeholder="Search saved meals or ingredients…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            allowClear
          />

          {visible.length === 0 ? (
            <Empty description="No saved meals yet. Group repeat meals to log them in one click." />
          ) : (
            <Flex vertical gap={10}>
              {visible.map((meal) => (
                <div
                  key={meal.id}
                  className="rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] px-3.5 py-3"
                >
                  <Flex align="start" justify="space-between" gap={8}>
                    <div className="min-w-0">
                      <Flex align="center" gap={6} wrap>
                        <Typography.Text strong className="truncate">
                          {meal.name}
                        </Typography.Text>
                        <Tag color="blue" className="!m-0 !text-[10px] tabular-nums">
                          {meal.default_servings}{" "}
                          {meal.default_servings === 1 ? "serving" : "servings"}
                        </Tag>
                      </Flex>
                      <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
                        Per serving: <strong>{Math.round(meal.per_serving.calories)} kcal</strong> · P{" "}
                        {meal.per_serving.protein_g}g · C {meal.per_serving.carbs_g}g · F{" "}
                        {meal.per_serving.fat_g}g
                      </Typography.Text>
                      <Typography.Text type="secondary" className="!mt-1 !block truncate !text-xs">
                        {meal.items.map((item) => `${item.name} (${item.quantity}${item.unit})`).join(" · ")}
                      </Typography.Text>
                      {meal.notes ? (
                        <Typography.Text type="secondary" className="!mt-0.5 !block !text-xs italic">
                          {meal.notes}
                        </Typography.Text>
                      ) : null}
                    </div>

                    <Flex align="center" gap={4} className="shrink-0">
                      <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        aria-label={`Edit ${meal.name}`}
                        onClick={() => setEditing(meal)}
                      />
                      <Popconfirm
                        title="Delete this saved meal?"
                        description="Past diary entries will stay unchanged."
                        okText="Delete"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => void onDelete(meal.id)}
                      >
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          aria-label={`Delete ${meal.name}`}
                        />
                      </Popconfirm>
                    </Flex>
                  </Flex>
                </div>
              ))}
            </Flex>
          )}
        </Flex>
      </Drawer>

      <Modal
        title="New saved meal"
        open={creating}
        onCancel={() => leaveMeal.current(() => setCreating(false))}
        footer={null}
        destroyOnHidden
        centered
        width={620}
      >
        <SavedMealForm
          foods={foods}
          submitLabel="Save meal"
          onCancel={() => setCreating(false)}
          onBindLeave={(requestLeave) => {
            leaveMeal.current = requestLeave;
          }}
          onSubmit={async (input) => {
            await onCreate(input);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        title="Edit saved meal"
        open={editing !== null}
        onCancel={() => leaveMeal.current(() => setEditing(null))}
        footer={null}
        destroyOnHidden
        centered
        width={620}
      >
        {editing ? (
          <SavedMealForm
            foods={foods}
            initialMeal={editing}
            submitLabel="Save changes"
            onCancel={() => setEditing(null)}
            onBindLeave={(requestLeave) => {
              leaveMeal.current = requestLeave;
            }}
            onSubmit={async (input) => {
              await onUpdate(editing.id, input);
              setEditing(null);
            }}
          />
        ) : null}
      </Modal>
    </>
  );
}
