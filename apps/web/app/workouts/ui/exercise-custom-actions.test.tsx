import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { Exercise } from "../domain/workout";
import { ExerciseDetail } from "./exercise-detail";
import { ExerciseLibrary } from "./exercise-library";

const BUILT_IN: Exercise = {
  id: 1,
  name: "Bench Press",
  measure_kind: "weight_reps",
  activity_kind: "strength",
  muscle_group: "chest",
  description: "Press bar from chest.",
  gif_url: null,
  supports_distance: false,
  home: false,
  custom: false,
  archived: false,
  created_at: "2026-12-11T00:00:00Z",
  updated_at: "2026-12-11T00:00:00Z",
};

const CUSTOM: Exercise = {
  ...BUILT_IN,
  id: 2,
  name: "Bulgarian Split Squat",
  muscle_group: "legs",
  custom: true,
};

describe("custom exercise actions", () => {
  it("shows Edit and Delete only for custom exercises in ExerciseDetail", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn().mockResolvedValue(undefined);

    const { rerender } = render(
      <AppProviders>
        <ExerciseDetail exercise={BUILT_IN} onEdit={onEdit} onDelete={onDelete} />
      </AppProviders>,
    );

    expect(screen.queryByRole("button", { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /delete/i })).not.toBeInTheDocument();

    rerender(
      <AppProviders>
        <ExerciseDetail exercise={CUSTOM} onEdit={onEdit} onDelete={onDelete} />
      </AppProviders>,
    );

    expect(screen.getByText("Custom")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: /delete/i }));
    const confirmButtons = screen.getAllByRole("button", { name: /delete/i });
    await user.click(confirmButtons[confirmButtons.length - 1]);
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  });

  it("renders Edit and Delete buttons only for custom exercises in ExerciseLibrary", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn().mockResolvedValue(undefined);

    render(
      <AppProviders>
        <ExerciseLibrary
          exercises={[BUILT_IN, CUSTOM]}
          onOpen={vi.fn()}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </AppProviders>,
    );

    expect(screen.queryByRole("button", { name: "Edit Bench Press" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete Bench Press" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit Bulgarian Split Squat" }));
    expect(onEdit).toHaveBeenCalledWith(CUSTOM);

    await user.click(screen.getByRole("button", { name: "Delete Bulgarian Split Squat" }));
    const confirmButtons = screen.getAllByRole("button", { name: /delete/i });
    await user.click(confirmButtons[confirmButtons.length - 1]);
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(CUSTOM));
  });
});
