import { estimateNutritionTargets } from "../../nutrition/domain/tdee-calculator";
import { habitOffer } from "./habit-offers";
import { currentQuestion, questionsFor } from "./objective-questions";
import type { BodyAnswers, NutritionAnswers, ObjectiveAnswers, SessionMinutes, WorkoutAnswers } from "./objective";
import { defaultNutrition, defaultWorkout, emptyBody } from "./objective";
import { bodyProblems, routineNames } from "./objective-preview";

const DAY_PRESETS: Record<string, number[]> = {
  every: [0, 1, 2, 3, 4, 5, 6],
  weekdays: [1, 2, 3, 4, 5],
  three: [1, 3, 5],
};

const TRAINING_DAYS: Record<string, number[]> = {
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 4, 5],
};

export function presentAnswers(answers: ObjectiveAnswers): ObjectiveAnswers {
  const ids = questionsFor(answers).map((question) => question.id);
  if (ids.includes(answers.step)) return answers;
  const offerId = answers.step.split(":")[1];
  const yes = `habit:${offerId}`;
  if (ids.includes(yes)) return { ...answers, step: yes };
  return { ...answers, step: "welcome" };
}

export function continueFrom(answers: ObjectiveAnswers): ObjectiveAnswers {
  return move(answers, 1);
}

export function choose(answers: ObjectiveAnswers, value: string): ObjectiveAnswers {
  return move(applyChoice(answers, value), 1);
}

export function skipFrom(answers: ObjectiveAnswers): ObjectiveAnswers {
  const chapter = currentQuestion(answers).chapter;
  if (chapter === "habits") {
    const next = { ...answers, habits_skipped: true, habits: [] };
    return { ...next, step: firstId(next, (id) => id.startsWith("workout") || id === "review") };
  }
  if (chapter === "workouts") {
    const next = { ...answers, workouts_skipped: true, workouts: null };
    return { ...next, step: firstId(next, (id) => id.startsWith("body") || id.startsWith("nutrition") || id === "review") };
  }
  if (chapter === "nutrition") return { ...answers, nutrition_skipped: true, nutrition: null, step: "review" };
  return answers;
}

export function backFrom(answers: ObjectiveAnswers): ObjectiveAnswers {
  const step = answers.step;
  if (step === "workout:goal" && answers.habits_skipped) {
    const restored = { ...answers, habits_skipped: false };
    return { ...restored, step: lastId(restored, (id) => id.startsWith("habit")) };
  }
  if (answers.workouts_skipped && (step === "nutrition:direction" || step === "body:sex")) {
    const restored = { ...answers, workouts_skipped: false };
    return { ...restored, step: lastId(restored, (id) => id.startsWith("body") || id.startsWith("workout")) };
  }
  if (step === "review" && answers.nutrition_skipped) {
    const restored = { ...answers, nutrition_skipped: false };
    return { ...restored, step: lastId(restored, (id) => id.startsWith("nutrition") || id.startsWith("body")) };
  }
  return move(answers, -1);
}

export function setupPreview(answers: ObjectiveAnswers) {
  const habits = answers.habits_skipped
    ? []
    : answers.habits.flatMap((habit) => {
        const title = habitOffer(habit.offer_id)?.title;
        return title ? [title] : [];
      });
  const routines = answers.workouts_skipped || !answers.workouts
    ? []
    : routineNames(answers.workouts.schedule_days.length, answers.workouts.experience);
  const meals = answers.nutrition_skipped || !answers.nutrition
    ? []
    : ["Breakfast", "Lunch", "Dinner", ...(answers.nutrition.meals === 4 ? ["Snack"] : [])];
  return { habits, routines, meals, calories: caloriesFor(answers) };
}

function move(answers: ObjectiveAnswers, direction: 1 | -1): ObjectiveAnswers {
  const ids = questionsFor(answers).map((question) => question.id);
  const index = Math.max(ids.indexOf(answers.step), 0);
  const next = ids[index + direction] ?? ids[index];
  return { ...answers, step: next };
}

function firstId(answers: ObjectiveAnswers, match: (id: string) => boolean) {
  return questionsFor(answers).map((question) => question.id).find(match) ?? "review";
}

function lastId(answers: ObjectiveAnswers, match: (id: string) => boolean) {
  const ids = questionsFor(answers).map((question) => question.id).filter(match);
  return ids.at(-1) ?? "welcome";
}

function applyChoice(answers: ObjectiveAnswers, value: string): ObjectiveAnswers {
  const [kind, id] = answers.step.split(":");
  if (kind === "habit") return value === "yes" ? addHabit(answers, id) : dropHabit(answers, id);
  if (kind === "habit_when") return patchHabit(answers, id, { schedule_days: DAY_PRESETS[value] ?? DAY_PRESETS.every });
  if (kind === "habit_amount") return patchAmount(answers, id, Number(value));
  if (kind === "workout") return { ...answers, workouts: patchWorkout(answers.workouts ?? defaultWorkout(), id, value) };
  if (kind === "body") return { ...answers, body: { ...(answers.body ?? emptyBody()), sex: value === "male" ? "male" : "female" } };
  if (kind === "nutrition") {
    return { ...answers, nutrition: patchNutrition(answers, id, value) };
  }
  return answers;
}

function addHabit(answers: ObjectiveAnswers, offerId: string): ObjectiveAnswers {
  const offer = habitOffer(offerId);
  if (!offer || answers.habits.some((habit) => habit.offer_id === offerId)) return answers;
  return {
    ...answers,
    habits: [...answers.habits, {
      offer_id: offer.id,
      schedule_days: [...offer.defaultDays],
      target_per_day: offer.defaultTarget,
      liters: offer.id === "water" ? 2 : undefined,
      minutes: offer.defaultMinutes,
      note: "",
    }],
  };
}

function dropHabit(answers: ObjectiveAnswers, offerId: string): ObjectiveAnswers {
  return { ...answers, habits: answers.habits.filter((habit) => habit.offer_id !== offerId) };
}

function patchHabit(answers: ObjectiveAnswers, offerId: string, patch: Partial<ObjectiveAnswers["habits"][number]>) {
  return { ...answers, habits: answers.habits.map((habit) => (habit.offer_id === offerId ? { ...habit, ...patch } : habit)) };
}

function patchAmount(answers: ObjectiveAnswers, offerId: string, amount: number): ObjectiveAnswers {
  const offer = habitOffer(offerId);
  const patch = offer?.kind === "count" ? { target_per_day: amount } : { minutes: amount };
  return patchHabit(answers, offerId, patch);
}

function patchWorkout(workout: WorkoutAnswers, field: string, value: string): WorkoutAnswers {
  if (field === "days") return { ...workout, schedule_days: TRAINING_DAYS[value] ?? TRAINING_DAYS[3] };
  if (field === "minutes") return { ...workout, session_minutes: Number(value) as SessionMinutes };
  if (field === "focus") return { ...workout, focus: value === "balanced" ? [] : [value] };
  if (field === "avoid") return { ...workout, avoid: value === "none" ? [] : [value] };
  return { ...workout, [field]: value };
}

function patchNutrition(answers: ObjectiveAnswers, field: string, value: string): NutritionAnswers {
  const nutrition = answers.nutrition ?? defaultNutrition(answers.workouts?.schedule_days.length ?? 0);
  if (field === "avoid") return { ...nutrition, avoid: value === "none" ? [] : [value] };
  if (field === "meals") return { ...nutrition, meals: value === "4" ? 4 : 3 };
  return { ...nutrition, [field]: value };
}

function caloriesFor(answers: ObjectiveAnswers) {
  if (answers.nutrition_skipped || !answers.nutrition || !answers.body || bodyProblems(answers.body)) return null;
  const body = answers.body as BodyAnswers & { sex: "male" | "female"; age_years: number; height_cm: number; weight_kg: number };
  return estimateNutritionTargets({
    sex: body.sex,
    ageYears: body.age_years,
    heightCm: body.height_cm,
    weightKg: body.weight_kg,
    activity: answers.nutrition.activity,
    direction: answers.nutrition.direction,
  }).calories_target;
}
