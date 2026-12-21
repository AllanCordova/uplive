import { WEEKDAY_LABELS, WEEKDAYS, type Weekday } from "../habits/domain/habit";

type WeekdayPickerProps = {
  value?: Weekday[];
  onChange?: (days: Weekday[]) => void;
};

export function WeekdayPicker({ value = [], onChange }: WeekdayPickerProps) {
  function toggle(day: Weekday) {
    const next = value.includes(day)
      ? value.filter((item) => item !== day)
      : [...value, day].sort((a, b) => a - b);
    onChange?.(next);
  }

  return (
    <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Weekdays">
      {WEEKDAYS.map((day) => {
        const active = value.includes(day);
        return (
          <button
            key={day}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(day)}
            className={`h-10 rounded-xl border text-xs transition-colors sm:text-sm ${
              active
                ? "border-[#8a6232] bg-[#8a6232] font-semibold text-white"
                : "border-[#e4d9c4] bg-[#f7f3ea] font-medium text-[#1c1915] hover:border-[#8a6232]/50"
            }`}
          >
            {WEEKDAY_LABELS[day]}
          </button>
        );
      })}
    </div>
  );
}
