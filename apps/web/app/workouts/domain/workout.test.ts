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
      archived: false,
      created_at: "2026-12-11T00:00:00Z",
      updated_at: "2026-12-11T00:00:00Z",
    });
    expect(exercise.name).toBe("Squat");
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
    expect(session.linked_habit_id).toBe(9);
    expect(session.habit_incremented).toBe(true);
  });

  it("parses rest days and next-load suggestions", async () => {
    const { nextLoadsDtoSchema, restDaysDtoSchema } = await import("../infrastructure/workout-dto-schema");
    expect(restDaysDtoSchema.parse([{ occurred_on: "2026-12-12" }])).toEqual([
      { occurred_on: "2026-12-12" },
    ]);
    const loads = nextLoadsDtoSchema.parse([
      {
        exercise_id: 3,
        exercise_name: "Bench Press",
        measure_kind: "weight_reps",
        suggested_weight: 42.5,
        suggested_reps: 8,
        suggested_duration_seconds: null,
        suggested_intensity: null,
      },
    ]);
    expect(loads[0]?.suggested_weight).toBe(42.5);
  });
});
