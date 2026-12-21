import type { BodyAnswers } from "./objective";

export function routineNames(dayCount: number, experience: string) {
  if (dayCount <= 0) return [];
  const names = dayCount <= 2
    ? ["Full body A", "Full body B"]
    : dayCount === 3 && experience === "beginner"
      ? ["Full body A", "Full body B", "Full body C"]
      : dayCount === 4
        ? ["Upper A", "Lower A", "Upper B", "Lower B"]
        : ["Push", "Pull", "Legs"];
  return names.slice(0, Math.min(names.length, dayCount));
}

export function bodyProblems(body: BodyAnswers | null) {
  if (!body?.sex) return "Choose sex";
  if (body.age_years == null || body.age_years < 13 || body.age_years > 100) return "Age must be between 13 and 100";
  if (body.height_cm == null || body.height_cm < 120 || body.height_cm > 230) {
    return "Height must be between 120 and 230 cm";
  }
  if (body.weight_kg == null || body.weight_kg <= 20 || body.weight_kg > 400) {
    return "Weight must be between 20 and 400 kg";
  }
  return null;
}

export function trainingDayProblem(days: number[]) {
  const unique = new Set(days);
  if (unique.size < 1 || unique.size > 6) return "Pick 1 to 6 training days";
  return null;
}
