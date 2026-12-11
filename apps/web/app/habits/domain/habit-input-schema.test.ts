import { describe, expect, it } from "vitest";
import { habitInputSchema } from "./habit-input-schema";

describe("habitInputSchema", () => {
  it("requires a title and at least one weekday", () => {
    expect(habitInputSchema.safeParse({ title: " ", schedule_days: [] }).success).toBe(false);
    expect(
      habitInputSchema.parse({ title: "Read", schedule_days: [1, 3], color: "blue" }),
    ).toMatchObject({ title: "Read", schedule_days: [1, 3], color: "blue" });
  });
});
