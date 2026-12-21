import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "../../test/render-with-router";
import { RoutineBuilder } from "./routine-builder";
import { LEG_DAY_ROUTINE, ROUTINE_EXERCISES } from "./routine-builder-fixtures";

async function replaceValue(user: ReturnType<typeof userEvent.setup>, field: HTMLElement, value: string) {
  await user.click(field);
  await user.keyboard("{Control>}a{/Control}");
  await user.keyboard(value);
}

describe("RoutineBuilder targets", () => {
  it("edits sets, reps, and kilograms after the exercise is already in the routine", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    renderWithRouter(
      <RoutineBuilder
        title={LEG_DAY_ROUTINE.name}
        routine={LEG_DAY_ROUTINE}
        exercises={ROUTINE_EXERCISES}
        submitLabel="Save changes"
        onCreateCustomExercise={vi.fn()}
        onSubmit={onSubmit}
        onOpenExercise={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Next step" }));

    await replaceValue(user, await screen.findByRole("spinbutton", { name: /Sets for Back Squat/ }), "5");
    await replaceValue(user, screen.getByRole("spinbutton", { name: /Reps for Back Squat/ }), "8");
    await replaceValue(user, screen.getByRole("textbox", { name: /Kilograms for Back Squat/ }), "100");

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          exercises: [
            expect.objectContaining({
              exercise_id: 1,
              target_sets: 5,
              target_reps: 8,
              target_weight: 100,
            }),
          ],
        }),
        null,
      );
    });
  });
});
