import { WEEKDAYS, type Weekday } from "../../habits/domain/habit";

const EVERY_DAY: Weekday[] = [...WEEKDAYS];
const WEEKDAYS_ONLY: Weekday[] = [1, 2, 3, 4, 5];
const MWF: Weekday[] = [1, 3, 5];

export type HabitOfferKind = "count" | "minutes" | "check";

export type HabitOffer = {
  id: string;
  prompt: string;
  title: string;
  kind: HabitOfferKind;
  defaultDays: Weekday[];
  defaultTarget?: number;
  defaultMinutes?: number;
};

export const HABIT_OFFERS: HabitOffer[] = [
  { id: "water", prompt: "Drink more water", title: "Drink water, keep healthy", kind: "count", defaultDays: EVERY_DAY, defaultTarget: 8 },
  { id: "workout", prompt: "Train on purpose", title: "Work out", kind: "check", defaultDays: MWF },
  { id: "walk", prompt: "Move every day", title: "Take a walk", kind: "minutes", defaultDays: EVERY_DAY, defaultMinutes: 20 },
  { id: "study", prompt: "Study with intent", title: "It's time to study.", kind: "minutes", defaultDays: WEEKDAYS_ONLY, defaultMinutes: 25 },
  { id: "language", prompt: "Learn a language", title: "Practice a language", kind: "minutes", defaultDays: WEEKDAYS_ONLY, defaultMinutes: 15 },
  { id: "read", prompt: "Read more", title: "Read a book", kind: "minutes", defaultDays: EVERY_DAY, defaultMinutes: 20 },
  { id: "sleep", prompt: "Sleep on time", title: "Sleep on time", kind: "check", defaultDays: EVERY_DAY },
  { id: "meditate", prompt: "Quiet your mind", title: "Meditate", kind: "minutes", defaultDays: EVERY_DAY, defaultMinutes: 10 },
  { id: "stretch", prompt: "Loosen up", title: "Stretch", kind: "minutes", defaultDays: EVERY_DAY, defaultMinutes: 10 },
  { id: "cook", prompt: "Cook at home", title: "Cook at home", kind: "check", defaultDays: EVERY_DAY },
  { id: "meal", prompt: "Eat a real meal", title: "Eat a healthy meal", kind: "check", defaultDays: EVERY_DAY },
  { id: "phone", prompt: "Phone down at night", title: "No phone before bed", kind: "check", defaultDays: EVERY_DAY },
  { id: "journal", prompt: "Write a few lines", title: "Journal", kind: "check", defaultDays: EVERY_DAY },
  { id: "tidy", prompt: "Reset the room", title: "Tidy for 10 minutes", kind: "minutes", defaultDays: EVERY_DAY, defaultMinutes: 10 },
  { id: "plan", prompt: "Close the day", title: "Plan tomorrow", kind: "check", defaultDays: WEEKDAYS_ONLY },
];

export function habitOffer(id: string) {
  return HABIT_OFFERS.find((offer) => offer.id === id);
}
