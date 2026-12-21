import { Typography } from "antd";
import { HABIT_CATEGORY_LABELS, WEEKDAY_LABELS, WEEKDAYS, type Weekday } from "../domain/habit";
import type { HabitTemplate } from "../domain/habit-templates";
import { HABIT_TEMPLATE_ICONS } from "./habit-template-icons";

type HabitTemplateCardProps = {
  template: HabitTemplate;
  added: boolean;
  selected: boolean;
  adding: boolean;
  onToggle: (template: HabitTemplate) => void;
};

export function HabitTemplateCard({
  template,
  added,
  selected,
  adding,
  onToggle,
}: HabitTemplateCardProps) {
  return (
    <button
      type="button"
      disabled={added || adding}
      aria-pressed={selected}
      onClick={() => onToggle(template)}
      className={`flex h-full min-h-20 w-full items-center gap-2 rounded-xl border px-2.5 py-3 text-left transition-colors ${
        selected ? "border-[#8a6232] bg-[#f6efe2]" : "border-slate-200/70 bg-slate-50/80"
      } ${added ? "cursor-not-allowed opacity-60" : "hover:border-[#8a6232]"}`}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-lg text-[#8a6232] sm:h-10 sm:w-10">
        {HABIT_TEMPLATE_ICONS[template.id]}
      </span>
      <span className="min-w-0 flex-1">
        <Typography.Text strong className="!block line-clamp-2 !text-sm !leading-snug">
          {template.title}
        </Typography.Text>
        <Typography.Text type="secondary" className="!block !text-xs">
          {HABIT_CATEGORY_LABELS[template.category]}
        </Typography.Text>
        <ScheduleMarks days={template.schedule_days} added={added} />
      </span>
    </button>
  );
}

function ScheduleMarks({ days, added }: { days: Weekday[]; added: boolean }) {
  if (added) {
    return (
      <Typography.Text type="secondary" className="!text-xs">
        Added
      </Typography.Text>
    );
  }

  if (days.length === WEEKDAYS.length) {
    return (
      <Typography.Text type="secondary" className="!text-xs">
        Every day
      </Typography.Text>
    );
  }

  return (
    <span className="mt-1 flex flex-wrap gap-0.5 lg:flex-nowrap">
      {days.map((day) => (
        <span
          key={day}
          className="rounded-full bg-white px-1 py-0.5 text-[10px] leading-none text-[rgba(0,0,0,0.65)] ring-1 ring-black/10"
        >
          {WEEKDAY_LABELS[day]}
        </span>
      ))}
    </span>
  );
}
