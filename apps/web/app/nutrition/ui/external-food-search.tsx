import { CheckOutlined, SearchOutlined } from "@ant-design/icons";
import { Alert, Button, Empty, Flex, Input, Spin, Tag, Typography } from "antd";
import { useEffect, useState } from "react";
import type { ExternalFood, FoodGroup, MealSlot } from "../domain/nutrition";
import { FoodGroupFilter } from "./food-group-filter";
import { FoodThumbnail } from "./food-thumbnail";
import { PortionStep } from "./portion-step";

const SEARCH_DELAY_MS = 280;

type ExternalFoodSearchProps = {
  onSearch: (query?: string, group?: FoodGroup) => Promise<ExternalFood[]>;
  onImport: (item: ExternalFood, quantity?: number) => Promise<void>;
  mealSlot?: MealSlot;
  actionLabel?: string;
  savedExternalIds?: ReadonlySet<string>;
  listClassName?: string;
};

export function ExternalFoodSearch({
  onSearch,
  onImport,
  mealSlot,
  actionLabel = "Select",
  savedExternalIds,
  listClassName = "max-h-72 overflow-y-auto",
}: ExternalFoodSearchProps) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<FoodGroup | "">("");
  const [searchState, setSearchState] = useState({ term: "", group: "" as FoodGroup | "", nonce: 0 });
  const [results, setResults] = useState<ExternalFood[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ExternalFood | null>(null);
  const [quantity, setQuantity] = useState<number>(100);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const request = searchState.group
      ? onSearch(searchState.term, searchState.group)
      : onSearch(searchState.term);
    request
      .then((items) => {
        if (!active) return;
        setResults(items);
        setLoaded(true);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load food catalog.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onSearch, searchState]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === searchState.term && group === searchState.group) return undefined;
    const handle = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      setSearchState((prev) => ({ term: trimmed, group, nonce: prev.nonce + 1 }));
    }, trimmed === "" ? 0 : SEARCH_DELAY_MS);
    return () => window.clearTimeout(handle);
  }, [query, group, searchState.term, searchState.group]);

  async function handleImport(item: ExternalFood, customQuantity?: number) {
    setImportingId(item.external_id);
    try {
      await onImport(item, customQuantity);
      setSelected(null);
    } finally {
      setImportingId(null);
    }
  }

  if (selected && mealSlot) {
    return (
      <PortionStep
        item={selected}
        mealSlot={mealSlot}
        quantity={quantity}
        submitting={importingId === selected.external_id}
        onChangeQuantity={setQuantity}
        onBack={() => setSelected(null)}
        onConfirm={() => void handleImport(selected, quantity)}
      />
    );
  }

  return (
    <Flex vertical gap={12}>
      <FoodGroupFilter value={group} onChange={setGroup} />
      <Input
        prefix={<SearchOutlined className="text-[#64748b]" />}
        placeholder="Search as you type (arroz, morango, queijo)…"
        value={query}
        allowClear
        onChange={(event) => setQuery(event.target.value)}
      />

      {error ? <Alert type="error" showIcon message={error} /> : null}

      {loading && !loaded ? (
        <Flex justify="center" className="py-10">
          <Spin description="Loading catalog…" />
        </Flex>
      ) : loaded && results.length === 0 ? (
        <Empty description="No matching products found." />
      ) : (
        <Flex vertical gap={8} className={listClassName}>
          {results.map((item) => {
            const isSaved = savedExternalIds?.has(item.external_id) ?? false;
            return (
              <div
                key={item.external_id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FoodThumbnail src={item.image_url} alt={item.name} size={44} />
                  <div className="min-w-0">
                    <Typography.Text strong className="!block truncate">
                      {item.name}
                    </Typography.Text>
                    <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
                      {item.brand ? `${item.brand} · ` : ""}
                      per {item.serving_size} {item.serving_unit} · {Math.round(item.calories)} kcal · P {item.protein_g}g ·
                      C {item.carbs_g}g · F {item.fat_g}g
                    </Typography.Text>
                  </div>
                </div>
                {isSaved ? (
                  <Tag icon={<CheckOutlined />} color="success" className="!m-0 shrink-0">
                    Saved
                  </Tag>
                ) : (
                  <Button
                    size="small"
                    type="primary"
                    className="shrink-0"
                    loading={importingId === item.external_id}
                    onClick={() => {
                      if (mealSlot) {
                        setSelected(item);
                        setQuantity(item.serving_size);
                      } else {
                        void handleImport(item);
                      }
                    }}
                  >
                    {actionLabel}
                  </Button>
                )}
              </div>
            );
          })}
        </Flex>
      )}
    </Flex>
  );
}
