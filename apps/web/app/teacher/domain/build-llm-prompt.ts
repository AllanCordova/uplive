import type { Exercise } from "../../workouts/domain/workout";

export function buildLlmPrompt(studentName: string, exercises: Exercise[]) {
  const names = exercises.map((exercise) => `- ${exercise.name} (${exercise.activity_kind}, ${exercise.measure_kind})`).join("\n");
  return [
    "You are writing a workout routine for upLive.",
    `Student: ${studentName}`,
    "Return only valid JSON. No markdown, no commentary.",
    "Return one routine object, or a JSON array of routine objects when the week has more than one training day.",
    "schedule_days may be one weekday number or a list of weekday numbers.",
    "Use only exercise names from this library:",
    names,
    "JSON shape:",
    JSON.stringify({
      name: "Push A",
      notes: "Optional notes",
      schedule_days: [1, 3, 5],
      repeats: true,
      exercises: [
        {
          name: "Bench Press",
          target_sets: 3,
          target_reps: 8,
          target_weight: 40,
          target_duration_seconds: null,
          target_distance_km: null,
          target_intensity: null,
        },
      ],
    }, null, 2),
    "schedule_days uses 0=Sunday through 6=Saturday.",
    "Strength uses target_sets, target_reps, and optional target_weight.",
    "Cardio and sport use target_sets, target_intensity 1-10, and duration or distance.",
  ].join("\n\n");
}
