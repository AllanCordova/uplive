import { WEEKDAYS, type HabitInput, type Weekday } from "./habit";

export type HabitTemplate = {
  id: string;
  title: string;
  color: HabitInput["color"];
  schedule_days: Weekday[];
  target_per_day: number;
};

const EVERY_DAY: Weekday[] = [...WEEKDAYS];

export const HABIT_TEMPLATES: HabitTemplate[] = [
  { id: "pray", title: "It's time to pray.", color: "purple", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "study", title: "It's time to study.", color: "blue", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "water", title: "Drink water, keep healthy", color: "green", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "read", title: "Read a book", color: "orange", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "walk", title: "Take a walk", color: "yellow", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "workout", title: "Work out", color: "red", schedule_days: [1, 3, 5], target_per_day: 1 },
];

export function habitInputFromTemplate(template: HabitTemplate): HabitInput {
  return {
    title: template.title,
    color: template.color,
    schedule_days: [...template.schedule_days],
    target_per_day: template.target_per_day,
  };
}

export function templateAlreadyAdded(titles: string[], template: HabitTemplate): boolean {
  const wanted = template.title.trim().toLowerCase();
  return titles.some((title) => title.trim().toLowerCase() === wanted);
}
