export type DayBalance =
  | { kind: "need_profile" }
  | { kind: "need_weight" }
  | {
      kind: "deficit" | "surplus" | "even";
      kcal: number;
      eaten: number;
      resting: number;
      exercise: number;
      exerciseKnown: boolean;
    };

export function dayBalance(input: {
  eaten: number;
  basalKcal: number | null;
  workoutKcal: number;
  workoutNote: string | null;
  profileComplete: boolean;
}): DayBalance {
  if (input.basalKcal == null) {
    return input.profileComplete ? { kind: "need_weight" } : { kind: "need_profile" };
  }

  const exerciseKnown = input.workoutNote !== "missing_weight";
  const exercise = exerciseKnown ? Math.round(input.workoutKcal) : 0;
  const resting = Math.round(input.basalKcal);
  const eaten = Math.round(input.eaten);
  const delta = eaten - (resting + exercise);
  const kind = delta < 0 ? "deficit" : delta > 0 ? "surplus" : "even";
  return { kind, kcal: Math.abs(delta), eaten, resting, exercise, exerciseKnown };
}
