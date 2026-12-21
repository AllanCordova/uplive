export type DayBalance = {
  kind: "deficit" | "surplus" | "even";
  kcal: number;
  eaten: number;
  target: number;
  exercise: number;
  exerciseKnown: boolean;
};

export function dayBalance(input: {
  eaten: number;
  caloriesTarget: number;
  workoutKcal: number;
  workoutNote: string | null;
}): DayBalance {
  const exerciseKnown = input.workoutNote !== "missing_weight";
  const exercise = exerciseKnown ? Math.round(input.workoutKcal) : 0;
  const target = Math.round(input.caloriesTarget);
  const eaten = Math.round(input.eaten);
  const delta = eaten - (target + exercise);
  const kind = delta < 0 ? "deficit" : delta > 0 ? "surplus" : "even";
  return { kind, kcal: Math.abs(delta), eaten, target, exercise, exerciseKnown };
}
