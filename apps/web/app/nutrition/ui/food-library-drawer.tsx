import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Drawer, Empty, Flex, Input, Modal, Popconfirm, Tabs, Tag, Typography } from "antd";
import { useMemo, useState } from "react";
import type { ExternalFood, Food, FoodInput } from "../domain/nutrition";
import { ExternalFoodSearch } from "./external-food-search";
import { FoodForm } from "./food-form";
import { FoodThumbnail } from "./food-thumbnail";

type FoodLibraryDrawerProps = {
  open: boolean;
  foods: Food[];
  onClose: () => void;
  onCreate: (input: FoodInput) => Promise<void>;
  onUpdate: (id: number, input: FoodInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onSearchExternal: (query?: string) => Promise<ExternalFood[]>;
  onImportExternal: (item: ExternalFood) => Promise<void>;
};

export function FoodLibraryDrawer({
  open,
  foods,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
  onSearchExternal,
  onImportExternal,
}: FoodLibraryDrawerProps) {
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Food | null>(null);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return foods;
    return foods.filter(
      (food) =>
        food.name.toLowerCase().includes(term) ||
        (food.brand ?? "").toLowerCase().includes(term),
    );
  }, [foods, query]);

  const savedExternalIds = useMemo(
    () => new Set(foods.map((food) => food.external_id).filter((id): id is string => Boolean(id))),
    [foods],
  );

  return (
    <>
      <Drawer
        title="Food library"
        open={open}
        onClose={onClose}
        size="large"
        destroyOnHidden
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
            New food
          </Button>
        }
      >
        <Tabs
          defaultActiveKey="catalog"
          items={[
            {
              key: "catalog",
              label: "Food catalog",
              children: (
                <ExternalFoodSearch
                  onSearch={onSearchExternal}
                  onImport={onImportExternal}
                  actionLabel="Save"
                  savedExternalIds={savedExternalIds}
                  listClassName="max-h-[calc(100dvh-220px)] overflow-y-auto overscroll-contain"
                />
              ),
            },
            {
              key: "my-foods",
              label: `My foods (${foods.length})`,
              children: (
                <Flex vertical gap={12}>
                  <Input
                    prefix={<SearchOutlined className="text-[#64748b]" />}
                    placeholder="Search your saved foods…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    allowClear
                  />

                  {visible.length === 0 ? (
                    <Empty description="No foods match your search." />
                  ) : (
                    <Flex vertical gap={8}>
                      {visible.map((food) => (
                        <div
                          key={food.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] px-3 py-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <FoodThumbnail src={food.image_url} alt={food.name} size={40} />
                            <div className="min-w-0">
                              <Flex align="center" gap={6} wrap>
                                <Typography.Text strong className="truncate">
                                  {food.name}
                                </Typography.Text>
                                {food.source === "custom" ? (
                                  <Tag color="purple" className="!m-0 !text-[10px]">
                                    Custom
                                  </Tag>
                                ) : food.source === "open_food_facts" ? (
                                  <Tag color="blue" className="!m-0 !text-[10px]">
                                    OFF
                                  </Tag>
                                ) : null}
                              </Flex>
                              <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
                                {food.serving_size} {food.serving_unit} · {Math.round(food.calories)}{" "}
                                kcal · P {food.protein_g}g · C {food.carbs_g}g · F {food.fat_g}g
                              </Typography.Text>
                            </div>
                          </div>
                          <Flex align="center" gap={4} className="shrink-0">
                            <Button
                              type="text"
                              size="small"
                              icon={<EditOutlined />}
                              aria-label={`Edit ${food.name}`}
                              onClick={() => setEditing(food)}
                            />
                            <Popconfirm
                              title="Delete this food?"
                              description="Past diary entries will stay unchanged."
                              okText="Delete"
                              okButtonProps={{ danger: true }}
                              onConfirm={() => void onDelete(food.id)}
                            >
                              <Button
                                type="text"
                                size="small"
                                danger
                                icon={<DeleteOutlined />}
                                aria-label={`Delete ${food.name}`}
                              />
                            </Popconfirm>
                          </Flex>
                        </div>
                      ))}
                    </Flex>
                  )}
                </Flex>
              ),
            },
          ]}
        />
      </Drawer>

      <Modal
        title="New food"
        open={creating}
        onCancel={() => setCreating(false)}
        footer={null}
        destroyOnHidden
        centered
      >
        <FoodForm
          submitLabel="Save food"
          onCancel={() => setCreating(false)}
          onSubmit={async (input) => {
            await onCreate(input);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        title="Edit food"
        open={editing !== null}
        onCancel={() => setEditing(null)}
        footer={null}
        destroyOnHidden
        centered
      >
        {editing ? (
          <FoodForm
            initial={editing}
            submitLabel="Save changes"
            onCancel={() => setEditing(null)}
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
