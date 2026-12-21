import { describe, expect, it } from "vitest";
import type { Exercise } from "../../workouts/domain/workout";
import { buildLlmPrompt } from "./build-llm-prompt";
import { extractJsonPayload, parseLlmRoutine, parseLlmRoutines } from "./parse-llm-routine";

const bench: Exercise = {
  id: 4,
  name: "Bench Press",
  measure_kind: "weight_reps",
  activity_kind: "strength",
  muscle_group: "chest",
  description: null,
  gif_url: null,
  supports_distance: false,
  home: false,
  custom: false,
  archived: false,
  created_at: "",
  updated_at: "",
};

describe("parseLlmRoutine", () => {
  it("maps exercise names onto the student library", () => {
    const parsed = parseLlmRoutine(
      JSON.stringify({
        name: "Push",
        schedule_days: [1, 3],
        exercises: [{ name: "bench press", target_sets: 3, target_reps: 8, target_weight: 40 }],
      }),
      [bench],
    );

    expect(parsed.unmatchedNames).toEqual([]);
    expect(parsed.routine.exercises[0]?.exercise_id).toBe(4);
    expect(parsed.routine.name).toBe("Push");
    expect(parsed.routine.schedule_days).toEqual([1, 3]);
  });

  it("accepts one weekday or a list of day routines", () => {
    const singleDay = parseLlmRoutine(
      JSON.stringify({
        name: "Upper A",
        schedule_days: 1,
        exercises: [{ name: "Bench Press", target_sets: 3, target_reps: 8 }],
      }),
      [bench],
    );
    const week = parseLlmRoutines(
      JSON.stringify([
        { name: "Upper A", schedule_days: [1], exercises: [{ name: "Bench Press", target_sets: 3 }] },
        { name: "Lower A", schedule_days: 2, exercises: [{ name: "Bench Press", target_sets: 4 }] },
      ]),
      [bench],
    );
    const wrapped = parseLlmRoutines(
      JSON.stringify({
        routines: [
          { name: "Upper B", schedule_days: [4], exercises: [{ name: "Bench Press", target_sets: 3 }] },
        ],
      }),
      [bench],
    );

    expect(singleDay.routine.schedule_days).toEqual([1]);
    expect(week.map((item) => item.routine.name)).toEqual(["Upper A", "Lower A"]);
    expect(week[1]?.routine.schedule_days).toEqual([2]);
    expect(wrapped).toHaveLength(1);
  });

  it("keeps unknown exercise names for the preview", () => {
    const parsed = parseLlmRoutine(
      "```json\n{\"name\":\"Push\",\"exercises\":[{\"name\":\"Invented Fly\",\"target_sets\":3}]}\n```",
      [bench],
    );

    expect(extractJsonPayload("```json\n{}\n```")).toBe("{}");
    expect(parsed.unmatchedNames).toEqual(["Invented Fly"]);
    expect(parsed.routine.exercises).toEqual([]);
  });
});

describe("buildLlmPrompt", () => {
  it("lists the student library and the JSON shape", () => {
    const prompt = buildLlmPrompt("Student", [bench]);
    expect(prompt).toContain("Student: Student");
    expect(prompt).toContain("Bench Press");
    expect(prompt).toContain("target_sets");
    expect(prompt).toContain("JSON array of routine objects");
  });
});
