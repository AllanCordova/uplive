export const MEASURE_KINDS = ["weight_reps", "reps_only", "duration", "intensity_duration"] as const;
export type MeasureKind = (typeof MEASURE_KINDS)[number];

export const MEASURE_KIND_LABELS: Record<MeasureKind, string> = {
  weight_reps: "Weight & reps",
  reps_only: "Reps only",
  duration: "Duration (seconds)",
  intensity_duration: "Intensity & duration",
};

export const ACTIVITY_KINDS = ["strength", "cardio", "sport"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

export const ACTIVITY_KIND_LABELS: Record<ActivityKind, string> = {
  strength: "Strength",
  cardio: "Cardio",
  sport: "Sport",
};

export const MUSCLE_GROUPS = [
  "chest",
  "back",
  "shoulders",
  "arms",
  "legs",
  "core",
  "other",
] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const MUSCLE_GROUP_LABELS: Record<MuscleGroup, string> = {
  chest: "Chest",
  back: "Back",
  shoulders: "Shoulders",
  arms: "Arms",
  legs: "Legs",
  core: "Core",
  other: "Other",
};

export const SESSION_STATUSES = ["in_progress", "completed", "cancelled"] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export type Exercise = {
  id: number;
  name: string;
  measure_kind: MeasureKind;
  activity_kind: ActivityKind;
  muscle_group: MuscleGroup;
  description: string | null;
  gif_url: string | null;
  supports_distance: boolean;
  home: boolean;
  custom: boolean;
  archived: boolean;
  created_at: string;
  updated_at: string;
};

export type ExerciseInput = {
  name: string;
  measure_kind?: MeasureKind;
  activity_kind?: ActivityKind;
  muscle_group?: MuscleGroup;
  description?: string | null;
  gif_url?: string | null;
  supports_distance?: boolean;
  home?: boolean;
  archived?: boolean;
};

export type RoutineExercise = {
  id: number;
  exercise_id: number;
  exercise_name: string;
  measure_kind: MeasureKind;
  position: number;
  target_sets: number;
  target_reps: number | null;
  target_weight: number | null;
  target_duration_seconds: number | null;
  target_distance_km: number | null;
  target_intensity: number | null;
};

export type LinkedHabitOption = {
  id: number;
  title: string;
};

export type Routine = {
  id: number;
  name: string;
  notes: string | null;
  cover_url: string | null;
  position: number;
  archived: boolean;
  schedule_days: number[];
  repeats: boolean;
  habit_id: number | null;
  exercises: RoutineExercise[];
  created_at: string;
  updated_at: string;
};

export type RoutineExerciseInput = {
  exercise_id: number;
  target_sets: number;
  target_reps?: number | null;
  target_weight?: number | null;
  target_duration_seconds?: number | null;
  target_distance_km?: number | null;
  target_intensity?: number | null;
};

export type RoutineInput = {
  name: string;
  notes?: string;
  archived?: boolean;
  schedule_days?: number[];
  repeats?: boolean;
  habit_id?: number | null;
  exercises: RoutineExerciseInput[];
};

export type PreviousSet = {
  weight: number | null;
  reps: number | null;
  duration_seconds: number | null;
  distance_km: number | null;
  intensity: number | null;
};

export type SessionSet = {
  id: number;
  position: number;
  weight: number | null;
  reps: number | null;
  duration_seconds: number | null;
  distance_km: number | null;
  intensity: number | null;
  completed: boolean;
  previous: PreviousSet | null;
};

export type PreviousPerformance = {
  weight: number | null;
  reps: number | null;
  duration_seconds: number | null;
  distance_km: number | null;
  intensity: number | null;
  suggested_weight: number | null;
  suggested_reps: number | null;
  suggested_intensity: number | null;
};

export type SessionExercise = {
  id: number;
  exercise_id: number | null;
  exercise_name: string;
  activity_kind: ActivityKind;
  measure_kind: MeasureKind;
  supports_distance: boolean;
  position: number;
  sets: SessionSet[];
  previous: PreviousPerformance | null;
};

export type WorkoutSession = {
  id: number;
  routine_id: number | null;
  linked_habit_id: number | null;
  habit_incremented: boolean;
  name: string;
  status: SessionStatus;
  occurred_on: string;
  started_at: string;
  completed_at: string | null;
  exercises: SessionExercise[];
  created_at: string;
  updated_at: string;
};

export type SessionSetInput = {
  weight?: number | null;
  reps?: number | null;
  duration_seconds?: number | null;
  distance_km?: number | null;
  intensity?: number | null;
};

export type RestDay = {
  occurred_on: string;
};
