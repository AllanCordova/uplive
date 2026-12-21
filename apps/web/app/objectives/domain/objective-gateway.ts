import type { ApplyResult, ObjectiveAnswers, ObjectiveProfile, ObjectiveStatus } from "./objective";

export type ObjectiveDraft = {
  status?: Extract<ObjectiveStatus, "pending" | "dismissed">;
  answers?: ObjectiveAnswers;
};

export type ObjectiveGateway = {
  show: () => Promise<ObjectiveProfile>;
  save: (draft: ObjectiveDraft) => Promise<ObjectiveProfile>;
  apply: (input: { answers: ObjectiveAnswers; today: string }) => Promise<ApplyResult>;
};
