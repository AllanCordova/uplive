import { describe, expect, it } from "vitest";
import { habitInputSchema } from "./habit-input-schema";
import {
  HABIT_TEMPLATES,
  habitInputFromTemplate,
  templateAlreadyAdded,
} from "./habit-templates";

describe("habit templates", () => {
  it("keeps unique ready habits that pass habit input validation", () => {
    const ids = HABIT_TEMPLATES.map((template) => template.id);
    const titles = HABIT_TEMPLATES.map((template) => template.title);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(titles).size).toBe(titles.length);
    expect(titles).toEqual(
      expect.arrayContaining([
        "It's time to pray.",
        "It's time to study.",
        "Drink water, keep healthy",
      ]),
    );

    for (const template of HABIT_TEMPLATES) {
      expect(habitInputSchema.safeParse(habitInputFromTemplate(template)).success).toBe(true);
    }
  });

  it("treats an existing habit title as already added", () => {
    const water = HABIT_TEMPLATES.find((template) => template.id === "water");
    expect(water).toBeDefined();
    expect(templateAlreadyAdded(["Drink water, keep healthy"], water!)).toBe(true);
    expect(templateAlreadyAdded(["Read a book"], water!)).toBe(false);
  });
});
