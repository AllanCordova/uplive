const WATER_TITLE = "Drink water, keep healthy";

export function habitProgressLabel(habit: { title: string; today_count: number; target_per_day: number }) {
  if (habit.title !== WATER_TITLE) return `${habit.today_count}/${habit.target_per_day}`;
  return `${liters(habit.today_count)}/${liters(habit.target_per_day)} L`;
}

function liters(quarters: number) {
  return String(Math.round(quarters * 25) / 100);
}
