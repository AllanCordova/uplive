import { CheckOutlined, SearchOutlined } from "@ant-design/icons";
import { Alert, Button, Empty, Flex, Input, Spin, Tag, Typography } from "antd";
import { useEffect, useState } from "react";
import type { ExternalFood, MealSlot } from "../domain/nutrition";
import { FoodThumbnail } from "./food-thumbnail";
import { PortionStep } from "./portion-step";

type ExternalFoodSearchProps = {
  onSearch: (query?: string) => Promise<ExternalFood[]>;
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
  const [searchState, setSearchState] = useState({ term: "", nonce: 0 });
  const [results, setResults] = useState<ExternalFood[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ExternalFood | null>(null);
  const [quantity, setQuantity] = useState<number>(100);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    onSearch(searchState.term)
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

  function triggerSearch(rawTerm: string) {
    const trimmed = rawTerm.trim();
    if (trimmed.length === 1) return;
    setLoading(true);
    setError(null);
    setSearchState((prev) => ({ term: trimmed, nonce: prev.nonce + 1 }));
  }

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
      <Flex gap={8}>
        <Input
          placeholder="Search food catalog (e.g. arroz, frango, whey)…"
          value={query}
          allowClear
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            if (next.trim() === "") triggerSearch("");
          }}
          onPressEnter={() => triggerSearch(query)}
        />
        <Button
          type="primary"
          icon={<SearchOutlined />}
          loading={loading}
          onClick={() => triggerSearch(query)}
        >
          Search
        </Button>
      </Flex>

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
                      {item.serving_size}
                      {item.serving_unit} · {Math.round(item.calories)} kcal · P {item.protein_g}g ·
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
