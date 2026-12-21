import type { Exercise, Routine, RoutineInput } from "../../workouts/domain/workout";
import { llmRoutinePayloadSchema, routinesFromPayload, type LlmRoutine } from "./llm-routine-schema";

export type ParsedLlmRoutine = {
  routine: Routine;
  unmatchedNames: string[];
};

export function extractJsonPayload(raw: string) {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return (fenced?.[1] ?? trimmed).trim();
}

export function parseLlmRoutine(raw: string, exercises: Exercise[]): ParsedLlmRoutine {
  return parseLlmRoutines(raw, exercises)[0]!;
}

export function parseLlmRoutines(raw: string, exercises: Exercise[]): ParsedLlmRoutine[] {
  const payload = llmRoutinePayloadSchema.parse(JSON.parse(extractJsonPayload(raw)));
  return routinesFromPayload(payload).map((item) => mapLlmRoutine(item, exercises));
}

export function routineInputFromDraft(routine: Routine): RoutineInput {
  return {
    name: routine.name,
    notes: routine.notes ?? "",
    schedule_days: routine.schedule_days,
    repeats: routine.repeats,
    habit_id: routine.habit_id,
    exercises: routine.exercises.map((exercise) => ({
      exercise_id: exercise.exercise_id,
      target_sets: exercise.target_sets,
      target_reps: exercise.target_reps,
      target_weight: exercise.target_weight,
      target_duration_seconds: exercise.target_duration_seconds,
      target_distance_km: exercise.target_distance_km,
      target_intensity: exercise.target_intensity,
    })),
  };
}

export function mapLlmRoutine(parsed: LlmRoutine, exercises: Exercise[]): ParsedLlmRoutine {
  const lookup = new Map(exercises.map((exercise) => [exercise.name.trim().toLowerCase(), exercise]));
  const unmatchedNames: string[] = [];
  const mapped = parsed.exercises.flatMap((item, index) => {
    const exercise = lookup.get(item.name.trim().toLowerCase());
    if (!exercise) {
      unmatchedNames.push(item.name);
      return [];
    }
    return [{
      id: index + 1,
      exercise_id: exercise.id,
      exercise_name: exercise.name,
      measure_kind: exercise.measure_kind,
      position: index,
      target_sets: item.target_sets,
      target_reps: item.target_reps ?? null,
      target_weight: item.target_weight ?? null,
      target_duration_seconds: item.target_duration_seconds ?? null,
      target_distance_km: item.target_distance_km ?? null,
      target_intensity: item.target_intensity ?? null,
    }];
  });

  return {
    unmatchedNames,
    routine: {
      id: 0,
      name: parsed.name,
      notes: parsed.notes ?? null,
      cover_url: null,
      position: 0,
      archived: false,
      schedule_days: parsed.schedule_days ?? [1, 3, 5],
      repeats: parsed.repeats ?? true,
      habit_id: null,
      exercises: mapped,
      created_at: "",
      updated_at: "",
    },
  };
}
