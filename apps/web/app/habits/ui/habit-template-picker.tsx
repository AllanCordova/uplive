import { Button, Card, Empty } from "antd";
import { useMemo, useState, type CSSProperties } from "react";
import {
  HABIT_TEMPLATES,
  filterHabitTemplates,
  templateAlreadyAdded,
  type HabitTemplate,
} from "../domain/habit-templates";
import { HabitTemplateCard } from "./habit-template-card";
import { HabitTemplateFilters, type HabitCategoryFilter } from "./habit-template-filters";

type HabitTemplatePickerProps = {
  existingTitles: string[];
  selectedIds: string[];
  adding: boolean;
  onToggle: (template: HabitTemplate) => void;
  onAdd: () => void;
};

const GALLERY_ROWS = 5;
const GALLERY_COLUMNS = Math.ceil(HABIT_TEMPLATES.length / GALLERY_ROWS);

export function HabitTemplatePicker({
  existingTitles,
  selectedIds,
  adding,
  onToggle,
  onAdd,
}: HabitTemplatePickerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<HabitCategoryFilter>("all");
  const visibleTemplates = useMemo(
    () => filterHabitTemplates(HABIT_TEMPLATES, query, category),
    [query, category],
  );

  return (
    <div className="mx-auto w-full">
      <Card
        title="Ready habits"
        className="shadow-sm"
        extra={
          selectedIds.length > 0 ? (
            <Button type="primary" loading={adding} onClick={onAdd}>
              Add {selectedIds.length}
            </Button>
          ) : null
        }
      >
        <HabitTemplateFilters
          query={query}
          category={category}
          onQuery={setQuery}
          onCategory={setCategory}
        />
        {visibleTemplates.length === 0 ? (
          <Empty description="No ready habits match these filters." />
        ) : (
          <div
            className="grid grid-cols-2 gap-2 md:grid-flow-col md:grid-cols-[repeat(var(--ready-habit-columns),minmax(0,1fr))] md:grid-rows-5"
            style={{ "--ready-habit-columns": GALLERY_COLUMNS } as CSSProperties}
          >
            {visibleTemplates.map((template) => (
              <HabitTemplateCard
                key={template.id}
                template={template}
                added={templateAlreadyAdded(existingTitles, template)}
                selected={selectedIds.includes(template.id)}
                adding={adding}
                onToggle={onToggle}
              />
            ))}
          </div>
        )}
        {selectedIds.length > 0 ? (
          <div className="sticky bottom-[calc(var(--mobile-tab-bar-height)+env(safe-area-inset-bottom)+0.5rem)] z-20 mt-4 md:hidden">
            <Button type="primary" size="large" block loading={adding} onClick={onAdd}>
              Add {selectedIds.length} habit{selectedIds.length === 1 ? "" : "s"}
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
