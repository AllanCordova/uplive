import { describe, expect, it } from "vitest";
import { selectedChoices, toggleChoice } from "./objective-choices";
import { emptyAnswers } from "./objective";

describe("multiple choices", () => {
  it("keeps every training goal that is tapped", () => {
    const start = { ...emptyAnswers(), step: "workout:goal" };
    const muscle = toggleChoice(start, "muscle");
    const both = toggleChoice(muscle, "fat_loss");

    expect(both.workouts?.goals).toEqual(["muscle", "fat_loss"]);
    expect(both.step).toBe("workout:goal");
    expect(selectedChoices(both)).toEqual(["muscle", "fat_loss"]);
    expect(toggleChoice(both, "muscle").workouts?.goals).toEqual(["fat_loss"]);
  });

  it("lets several injuries stay selected and clears them with nothing", () => {
    const start = { ...emptyAnswers(), step: "workout:avoid" };
    const knees = toggleChoice(start, "knees");
    const both = toggleChoice(knees, "shoulders");

    expect(both.workouts?.avoid).toEqual(["knees", "shoulders"]);
    expect(toggleChoice(both, "none").workouts?.avoid).toEqual([]);
    expect(selectedChoices(start)).toEqual(["none"]);
  });

  it("lets several food restrictions stay selected", () => {
    const start = { ...emptyAnswers(), step: "nutrition:avoid" };
    const both = toggleChoice(toggleChoice(start, "lactose"), "gluten");

    expect(both.nutrition?.avoid).toEqual(["lactose", "gluten"]);
    expect(selectedChoices(both)).toEqual(["lactose", "gluten"]);
  });
});
