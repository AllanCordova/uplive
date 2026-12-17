import { describe, expect, it } from "vitest";
import { HABIT_TEMPLATES } from "../../habits/domain/habit-templates";
import { HABIT_OFFERS } from "./habit-offers";
import { emptyAnswers, type ObjectiveAnswers } from "./objective";
import { choose, setupPreview, skipFrom } from "./objective-flow";
import { routineNames } from "./objective-preview";

describe("objective setup", () => {
  it("uses the ready habit titles", () => {
    const titles = new Set(HABIT_TEMPLATES.map((template) => template.title));
    for (const offer of HABIT_OFFERS) expect(titles.has(offer.title)).toBe(true);
  });

  it("names routines the same way the server split does", () => {
    expect(routineNames(1, "intermediate")).toEqual(["Full body A"]);
    expect(routineNames(3, "beginner")).toEqual(["Full body A", "Full body B", "Full body C"]);
    expect(routineNames(5, "intermediate")).toEqual(["Push", "Pull", "Legs"]);
  });

  it("asks one habit at a time", () => {
    const yes = choose({ ...emptyAnswers(), step: "habit:water" }, "yes");
    expect(yes.step).toBe("habit_when:water");
    expect(yes.habits.map((habit) => habit.offer_id)).toEqual(["water"]);

    const days = choose(yes, "weekdays");
    expect(days.habits[0]?.schedule_days).toEqual([1, 2, 3, 4, 5]);
    expect(days.step).toBe("habit_amount:water");

    const no = choose({ ...emptyAnswers(), step: "habit:water" }, "no");
    expect(no.habits).toEqual([]);
    expect(no.step).toBe("habit:workout");
  });

  it("skips a chapter without finishing the questionnaire", () => {
    const next = skipFrom({ ...emptyAnswers(), step: "habit:water" });
    expect(next.habits_skipped).toBe(true);
    expect(next.step).toBe("workout:goal");
  });

  it("previews the calorie target from the shared formula", () => {
    const answers: ObjectiveAnswers = {
      ...emptyAnswers(),
      step: "review",
      nutrition_skipped: false,
      body: { sex: "male", age_years: 30, height_cm: 180, weight_kg: 80 },
      nutrition: { direction: "maintain", pattern: "omnivore", avoid: [], activity: "moderate", meals: 3 },
    };

    const training = choose({ ...emptyAnswers(), step: "workout:days" }, "3");
    expect(training.workouts?.schedule_days).toEqual([1, 3, 5]);
    expect(choose({ ...emptyAnswers(), step: "workout:focus" }, "balanced").workouts?.focus).toEqual([]);
    expect(setupPreview(answers).calories).toBe(2760);
    expect(setupPreview(answers).meals).toEqual(["Breakfast", "Lunch", "Dinner"]);
  });
});
