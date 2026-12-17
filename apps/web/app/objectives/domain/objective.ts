import { habitOffer } from "./habit-offers";

const LEGACY_STEPS: Record<string, string> = {
  welcome: "welcome",
  habits: "habit:water",
  habit_details: "habit:water",
  workouts: "workout:goal",
  workout_body: "body:sex",
  nutrition: "nutrition:direction",
  review: "review",
};

export type ObjectiveStep = string;
export type ObjectiveStatus = "pending" | "dismissed" | "completed";
export type TrainingGoal = "muscle" | "strength" | "fitness" | "fat_loss";
export type Experience = "beginner" | "intermediate" | "advanced";
export type TrainingPlace = "gym" | "home";
export type SessionMinutes = number;
export type FoodDirection = "lose" | "maintain" | "gain";
export type EatingPattern = "omnivore" | "vegetarian" | "vegan";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";

export type HabitSelection = {
  offer_id: string;
  schedule_days: number[];
  target_per_day?: number;
  liters?: number;
  minutes?: number;
  note?: string;
};

export type WorkoutAnswers = {
  goal: TrainingGoal;
  goals: TrainingGoal[];
  experience: Experience;
  place: TrainingPlace;
  schedule_days: number[];
  session_minutes: SessionMinutes;
  focus: string[];
  avoid: string[];
};

export type BodyAnswers = {
  sex: "male" | "female" | "";
  age_years: number | null;
  height_cm: number | null;
  weight_kg: number | null;
};

export type NutritionAnswers = {
  direction: FoodDirection;
  pattern: EatingPattern;
  avoid: string[];
  activity: ActivityLevel;
  meals: 3 | 4;
};

export type ObjectiveAnswers = {
  step: ObjectiveStep;
  habits_skipped: boolean;
  workouts_skipped: boolean;
  nutrition_skipped: boolean;
  habits: HabitSelection[];
  workouts: WorkoutAnswers | null;
  body: BodyAnswers | null;
  nutrition: NutritionAnswers | null;
};

export type ObjectiveProfile = {
  status: ObjectiveStatus;
  answers: ObjectiveAnswers;
};

export type ObjectiveCreated = {
  habits: string[];
  routines: string[];
  calories_target: number | null;
  saved_meals: string[];
};

export type ApplyResult = ObjectiveProfile & { created: ObjectiveCreated };

export function emptyBody(): BodyAnswers {
  return { sex: "", age_years: null, height_cm: null, weight_kg: null };
}

export function defaultWorkout(): WorkoutAnswers {
  return {
    goal: "muscle",
    goals: [],
    experience: "beginner",
    place: "gym",
    schedule_days: [1, 3, 5],
    session_minutes: 45,
    focus: [],
    avoid: [],
  };
}

export function activityFromTrainingDays(days: number): ActivityLevel {
  if (days <= 1) return "light";
  if (days <= 3) return "moderate";
  if (days <= 5) return "active";
  return "very_active";
}

export function defaultNutrition(trainingDays = 0): NutritionAnswers {
  return {
    direction: "maintain",
    pattern: "omnivore",
    avoid: [],
    activity: activityFromTrainingDays(trainingDays),
    meals: 3,
  };
}

export function emptyAnswers(): ObjectiveAnswers {
  return {
    step: "welcome",
    habits_skipped: false,
    workouts_skipped: false,
    nutrition_skipped: false,
    habits: [],
    workouts: null,
    body: null,
    nutrition: null,
  };
}

function knownStep(value: unknown) {
  if (typeof value !== "string") return "welcome";
  if (LEGACY_STEPS[value]) return LEGACY_STEPS[value];
  if (/^(habit|habit_when|habit_amount):[a-z0-9_]+$/.test(value)) return value;
  if (/^(workout|body|nutrition):[a-z0-9_]+$/.test(value)) return value;
  return "welcome";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const TRAINING_GOALS = ["muscle", "strength", "fitness", "fat_loss"] as const;

function normalizeWorkout(raw: Record<string, unknown>): WorkoutAnswers {
  const workout = { ...defaultWorkout(), ...raw } as WorkoutAnswers;
  const listed = Array.isArray(raw.goals)
    ? raw.goals.map(String).filter((goal): goal is TrainingGoal => TRAINING_GOALS.includes(goal as TrainingGoal))
    : null;
  const goals = listed ?? (workout.goal ? [workout.goal] : []);
  return { ...workout, goals, goal: goals[0] ?? "muscle" };
}

function weekdays(value: unknown, fallback: number[]) {
  if (!Array.isArray(value)) return fallback;
  const days = value.map(Number).filter((day) => day >= 0 && day <= 6);
  return days.length > 0 ? days : fallback;
}

export function normalizeAnswers(raw: unknown): ObjectiveAnswers {
  const source = isRecord(raw) ? raw : {};
  const step = knownStep(source.step);
  const habits = Array.isArray(source.habits) ? source.habits.filter(isRecord).flatMap((row) => {
    const offer = habitOffer(String(row.offer_id ?? ""));
    if (!offer) return [];
    return [{
      offer_id: offer.id,
      schedule_days: weekdays(row.schedule_days, [...offer.defaultDays]),
      target_per_day: typeof row.target_per_day === "number" ? row.target_per_day : offer.defaultTarget,
      liters: typeof row.liters === "number" ? row.liters : undefined,
      minutes: typeof row.minutes === "number" ? row.minutes : offer.defaultMinutes,
      note: typeof row.note === "string" ? row.note : "",
    }];
  }) : [];

  return {
    step,
    habits_skipped: source.habits_skipped === true,
    workouts_skipped: source.workouts_skipped === true,
    nutrition_skipped: source.nutrition_skipped === true,
    habits,
    workouts: isRecord(source.workouts) ? normalizeWorkout(source.workouts) : null,
    body: isRecord(source.body) ? { ...emptyBody(), ...source.body } as BodyAnswers : null,
    nutrition: isRecord(source.nutrition) ? { ...defaultNutrition(), ...source.nutrition } as NutritionAnswers : null,
  };
}
