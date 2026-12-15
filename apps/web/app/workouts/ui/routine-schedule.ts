import { WEEKDAYS, type Weekday } from "../../habits/domain/habit";
import type { Routine } from "../domain/workout";

export function scheduledToday(routine: Routine, weekday: Weekday) {
  if (!routine.repeats) return true;
  if (routine.schedule_days.length === 0) return true;
  return routine.schedule_days.includes(weekday);
}

export function plannedWeekdays(routines: Routine[]) {
  const days = new Set<Weekday>();
  for (const routine of routines) {
    if (!routine.repeats || routine.schedule_days.length === 0) {
      for (const day of WEEKDAYS) days.add(day);
      continue;
    }
    for (const day of routine.schedule_days) days.add(day as Weekday);
  }
  return days;
}

export function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
