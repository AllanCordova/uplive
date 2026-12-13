import { WEEKDAYS, type HabitCategory, type HabitInput, type Weekday } from "./habit";

export type HabitTemplate = {
  id: string;
  title: string;
  color: HabitInput["color"];
  category: HabitCategory;
  schedule_days: Weekday[];
  target_per_day: number;
};

const EVERY_DAY: Weekday[] = [...WEEKDAYS];
const WEEKDAYS_ONLY: Weekday[] = [1, 2, 3, 4, 5];

export const HABIT_TEMPLATES: HabitTemplate[] = [
  { id: "pray", title: "It's time to pray.", color: "purple", category: "mind", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "study", title: "It's time to study.", color: "blue", category: "learning", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "water", title: "Drink water, keep healthy", color: "green", category: "health", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "read", title: "Read a book", color: "orange", category: "learning", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "walk", title: "Take a walk", color: "yellow", category: "fitness", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "workout", title: "Work out", color: "red", category: "fitness", schedule_days: [1, 3, 5], target_per_day: 1 },
  { id: "meditate", title: "Meditate", color: "purple", category: "mind", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "sleep", title: "Sleep on time", color: "blue", category: "health", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "stretch", title: "Stretch", color: "green", category: "fitness", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "journal", title: "Journal", color: "orange", category: "mind", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "phone", title: "No phone before bed", color: "gray", category: "health", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "meal", title: "Eat a healthy meal", color: "green", category: "health", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "plan", title: "Plan tomorrow", color: "blue", category: "productivity", schedule_days: WEEKDAYS_ONLY, target_per_day: 1 },
  { id: "language", title: "Practice a language", color: "yellow", category: "learning", schedule_days: WEEKDAYS_ONLY, target_per_day: 1 },
  { id: "tidy", title: "Tidy for 10 minutes", color: "orange", category: "home", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "vitamins", title: "Take vitamins", color: "red", category: "health", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "floss", title: "Floss", color: "blue", category: "health", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "gratitude", title: "Practice gratitude", color: "purple", category: "mind", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "cook", title: "Cook at home", color: "orange", category: "home", schedule_days: EVERY_DAY, target_per_day: 1 },
  { id: "review", title: "Review the day", color: "gray", category: "productivity", schedule_days: WEEKDAYS_ONLY, target_per_day: 1 },
];

export function habitInputFromTemplate(template: HabitTemplate): HabitInput {
  return {
    title: template.title,
    color: template.color,
    category: template.category,
    schedule_days: [...template.schedule_days],
    target_per_day: template.target_per_day,
  };
}

export function templateAlreadyAdded(titles: string[], template: HabitTemplate): boolean {
  const wanted = template.title.trim().toLowerCase();
  return titles.some((title) => title.trim().toLowerCase() === wanted);
}

export function filterHabitTemplates(
  templates: HabitTemplate[],
  query: string,
  category: HabitCategory | "all",
) {
  const needle = query.trim().toLowerCase();
  return templates.filter((template) => {
    const matchesCategory = category === "all" || template.category === category;
    const matchesQuery = needle.length === 0 || template.title.toLowerCase().includes(needle);
    return matchesCategory && matchesQuery;
  });
}
