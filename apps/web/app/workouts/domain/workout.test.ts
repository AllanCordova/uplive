import { describe, expect, it } from "vitest";
import { exerciseDtoSchema, sessionDtoSchema } from "../infrastructure/workout-dto-schema";

describe("workout dto schemas", () => {
  it("parses an exercise", () => {
    const exercise = exerciseDtoSchema.parse({
      id: 1,
      name: "Squat",
      measure_kind: "weight_reps",
      activity_kind: "strength",
      muscle_group: "legs",
      description: "Sit down and stand up.",
      gif_url: "https://example.com/squat.gif",
      custom: false,
      archived: false,
      created_at: "2026-12-11T00:00:00Z",
      updated_at: "2026-12-11T00:00:00Z",
    });
    expect(exercise.name).toBe("Squat");
    expect(exercise.custom).toBe(false);
  });

  it("parses a routine with weekday schedule", async () => {
    const { routineDtoSchema } = await import("../infrastructure/workout-dto-schema");
    const routine = routineDtoSchema.parse({
      id: 1,
      name: "Push",
      notes: null,
      cover_url: null,
      position: 0,
      archived: false,
      schedule_days: [1, 3, 5],
      repeats: true,
      habit_id: 9,
      exercises: [],
      created_at: "2026-12-11T00:00:00Z",
      updated_at: "2026-12-11T00:00:00Z",
    });
    expect(routine.schedule_days).toEqual([1, 3, 5]);
    expect(routine.habit_id).toBe(9);
  });

  it("parses a session with sets", () => {
    const session = sessionDtoSchema.parse({
      id: 1,
      routine_id: 2,
      linked_habit_id: 9,
      habit_incremented: true,
      name: "Push",
      status: "in_progress",
      occurred_on: "2026-12-11",
      started_at: "2026-12-11T12:00:00Z",
      completed_at: null,
      exercises: [
        {
          id: 10,
          exercise_id: 3,
          exercise_name: "Bench",
          activity_kind: "strength",
          measure_kind: "weight_reps",
          position: 0,
          previous: null,
          sets: [
            {
              id: 100,
              position: 0,
              weight: null,
              reps: null,
              duration_seconds: null,
              intensity: null,
              completed: false,
            },
          ],
        },
      ],
      created_at: "2026-12-11T12:00:00Z",
      updated_at: "2026-12-11T12:00:00Z",
    });
    expect(session.exercises[0]?.sets).toHaveLength(1);
    expect(session.exercises[0]?.supports_distance).toBe(false);
    expect(session.exercises[0]?.sets[0]?.distance_km).toBeNull();
    expect(session.linked_habit_id).toBe(9);
    expect(session.habit_incremented).toBe(true);
  });

  it("parses cardio distance fields on exercise, routine, and session", async () => {
    const { routineDtoSchema } = await import("../infrastructure/workout-dto-schema");
    const exercise = exerciseDtoSchema.parse({
      id: 2,
      name: "Running",
      measure_kind: "intensity_duration",
      activity_kind: "cardio",
      muscle_group: "other",
      description: null,
      gif_url: null,
      supports_distance: true,
      custom: true,
      archived: false,
      created_at: "2026-12-11T00:00:00Z",
      updated_at: "2026-12-11T00:00:00Z",
    });
    expect(exercise.supports_distance).toBe(true);
    expect(exercise.custom).toBe(true);

    const routine = routineDtoSchema.parse({
      id: 3,
      name: "5K Run",
      notes: null,
      cover_url: null,
      position: 0,
      archived: false,
      schedule_days: [2],
      repeats: true,
      habit_id: null,
      exercises: [
        {
          id: 9,
          exercise_id: 2,
          exercise_name: "Running",
          measure_kind: "intensity_duration",
          position: 0,
          target_sets: 1,
          target_reps: null,
          target_weight: null,
          target_duration_seconds: null,
          target_distance_km: 5,
          target_intensity: 6,
        },
      ],
      created_at: "2026-12-11T00:00:00Z",
      updated_at: "2026-12-11T00:00:00Z",
    });
    expect(routine.exercises[0]?.target_distance_km).toBe(5);
  });

  it("parses rest days", async () => {
    const { restDaysDtoSchema } = await import("../infrastructure/workout-dto-schema");
    expect(restDaysDtoSchema.parse([{ occurred_on: "2026-12-12" }])).toEqual([
      { occurred_on: "2026-12-12" },
    ]);
  });
});
