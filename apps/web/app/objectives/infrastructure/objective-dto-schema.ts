import { z } from "zod";
import { normalizeAnswers, type ApplyResult, type ObjectiveProfile } from "../domain/objective";

const statusSchema = z.enum(["pending", "dismissed", "completed"]);

const createdSchema = z.object({
  habits: z.array(z.string()).default([]),
  routines: z.array(z.string()).default([]),
  calories_target: z.number().nullable().optional(),
  saved_meals: z.array(z.string()).default([]),
});

const profileFields = z.object({
  status: statusSchema,
  answers: z.unknown().optional(),
});

export function parseObjectiveProfile(data: unknown): ObjectiveProfile {
  const raw = profileFields.parse(data);
  return { status: raw.status, answers: normalizeAnswers(raw.answers ?? {}) };
}

export function parseApplyResult(data: unknown): ApplyResult {
  const raw = profileFields.extend({ created: createdSchema.optional() }).parse(data);
  const created = raw.created;
  return {
    status: raw.status,
    answers: normalizeAnswers(raw.answers ?? {}),
    created: {
      habits: created?.habits ?? [],
      routines: created?.routines ?? [],
      calories_target: created?.calories_target ?? null,
      saved_meals: created?.saved_meals ?? [],
    },
  };
}
