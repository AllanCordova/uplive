import { describe, expect, it } from "vitest";
import { habitStatsDtoSchema } from "../infrastructure/habit-stats-dto-schema";

describe("habitStatsDtoSchema", () => {
  it("parses habit month stats", () => {
    const stats = habitStatsDtoSchema.parse({
      habit_id: 1,
      month: "2026-12",
      days: [{ date: "2026-12-11", status: "completed", scheduled: true }],
      completion_rate_7d: 0.5,
      completion_rate_30d: 0.25,
      current_streak: 2,
      best_streak: 5,
    });
    expect(stats.completion_rate_7d).toBe(0.5);
    expect(stats.days[0]?.status).toBe("completed");
  });
});
