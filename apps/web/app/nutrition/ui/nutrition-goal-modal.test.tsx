import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithRouter } from "../../test/render-with-router";
import type { NutritionGoal } from "../domain/nutrition";
import { NutritionGoalModal } from "./nutrition-goal-modal";

const goal: NutritionGoal = {
  calories_target: 1900,
  protein_target_g: 140,
  carbs_target_g: 302,
  fat_target_g: 66,
  updated_at: "2026-12-15T00:00:00Z",
};

describe("NutritionGoalModal", () => {
  it("rewrites macros when the calorie target or the split changes", async () => {
    const user = userEvent.setup();
    renderWithRouter(<NutritionGoalModal open goal={goal} onClose={() => undefined} onSave={async () => undefined} />);

    const calories = screen.getByRole("spinbutton", { name: "Calories (kcal)" });
    await user.clear(calories);
    await user.type(calories, "1900");

    expect(screen.getByRole("spinbutton", { name: "Protein (g)" })).toHaveValue("143");
    expect(screen.getByRole("spinbutton", { name: "Carbs (g)" })).toHaveValue("190");
    expect(screen.getByRole("spinbutton", { name: "Fat (g)" })).toHaveValue("63");

    await user.click(screen.getByRole("combobox", { name: "Macro split" }));
    await user.click(await screen.findByText("High protein"));

    expect(screen.getByRole("spinbutton", { name: "Protein (g)" })).toHaveValue("190");
    expect(screen.getByRole("spinbutton", { name: "Carbs (g)" })).toHaveValue("166");
    expect(screen.getByRole("spinbutton", { name: "Fat (g)" })).toHaveValue("53");
  });
});
