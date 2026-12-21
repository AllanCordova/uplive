import type { ObjectiveAnswers, WorkoutAnswers } from "./objective";
import { defaultNutrition, defaultWorkout } from "./objective";

export function toggleChoice(answers: ObjectiveAnswers, value: string): ObjectiveAnswers {
  if (answers.step === "workout:goal") return toggleGoals(answers, value);
  if (answers.step === "workout:avoid") return toggleAvoid(answers, "workouts", value);
  if (answers.step === "nutrition:avoid") return toggleAvoid(answers, "nutrition", value);
  return answers;
}

export function selectedChoices(answers: ObjectiveAnswers): string[] {
  if (answers.step === "workout:goal") return answers.workouts?.goals ?? [];
  if (answers.step === "workout:avoid") return marked(answers.workouts?.avoid ?? []);
  if (answers.step === "nutrition:avoid") return marked(answers.nutrition?.avoid ?? []);
  return [];
}

function toggleGoals(answers: ObjectiveAnswers, value: string): ObjectiveAnswers {
  const workout = answers.workouts ?? defaultWorkout();
  const goals = toggleValue(workout.goals, value) as WorkoutAnswers["goals"];
  return { ...answers, workouts: { ...workout, goals, goal: goals[0] ?? "muscle" } };
}

function toggleAvoid(answers: ObjectiveAnswers, chapter: "workouts" | "nutrition", value: string): ObjectiveAnswers {
  if (chapter === "workouts") {
    const workout = answers.workouts ?? defaultWorkout();
    return { ...answers, workouts: { ...workout, avoid: value === "none" ? [] : toggleValue(workout.avoid, value) } };
  }
  const nutrition = answers.nutrition ?? defaultNutrition(answers.workouts?.schedule_days.length ?? 0);
  return { ...answers, nutrition: { ...nutrition, avoid: value === "none" ? [] : toggleValue(nutrition.avoid, value) } };
}

function toggleValue(current: string[], value: string) {
  return current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
}

function marked(values: string[]) {
  return values.length > 0 ? values : ["none"];
}
