import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { Exercise, Routine } from "../domain/workout";
import { RoutineBuilder } from "./routine-builder";

const EXERCISES: Exercise[] = [
  {
    id: 1,
    name: "Back Squat",
    measure_kind: "weight_reps",
    activity_kind: "strength",
    muscle_group: "legs",
    description: null,
    gif_url: null,
    supports_distance: false,
    custom: false,
    archived: false,
    created_at: "2026-12-11T00:00:00Z",
    updated_at: "2026-12-11T00:00:00Z",
  },
  {
    id: 2,
    name: "Running",
    measure_kind: "intensity_duration",
    activity_kind: "cardio",
    muscle_group: "other",
    description: null,
    gif_url: null,
    supports_distance: true,
    custom: false,
    archived: false,
    created_at: "2026-12-11T00:00:00Z",
    updated_at: "2026-12-11T00:00:00Z",
  },
  {
    id: 3,
    name: "Jump Rope",
    measure_kind: "intensity_duration",
    activity_kind: "cardio",
    muscle_group: "other",
    description: null,
    gif_url: null,
    supports_distance: false,
    custom: false,
    archived: false,
    created_at: "2026-12-11T00:00:00Z",
    updated_at: "2026-12-11T00:00:00Z",
  },
];

const ROUTINE: Routine = {
  id: 9,
  name: "Leg Day",
  notes: "Heavy compounds",
  cover_url: null,
  position: 0,
  archived: false,
  schedule_days: [1, 4],
  repeats: true,
  habit_id: null,
  exercises: [
    {
      id: 11,
      exercise_id: 1,
      exercise_name: "Back Squat",
      measure_kind: "weight_reps",
      position: 0,
      target_sets: 3,
      target_reps: 5,
      target_weight: 80,
      target_duration_seconds: null,
      target_distance_km: null,
      target_intensity: null,
    },
  ],
  created_at: "2026-12-11T00:00:00Z",
  updated_at: "2026-12-11T00:00:00Z",
};

describe("RoutineBuilder", () => {
  it("uses a top-right arrow button on step 1, opens step 2, highlights targets, and navigates to custom exercise", async () => {
    const user = userEvent.setup();
    const onCreateCustomExercise = vi.fn();

    render(
      <AppProviders>
        <RoutineBuilder
          exercises={EXERCISES}
          onCreateCustomExercise={onCreateCustomExercise}
          onSubmit={vi.fn().mockResolvedValue(undefined)}
          onOpenExercise={vi.fn()}
        />
      </AppProviders>,
    );

    expect(screen.queryByRole("button", { name: /^next$/i })).not.toBeInTheDocument();
    const nextButton = screen.getByRole("button", { name: "Next step" });

    await user.type(screen.getByLabelText("Routine name"), "Push");
    await user.click(nextButton);

    expect(await screen.findByPlaceholderText(/search exercises/i)).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/create a custom/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /create custom exercise/i }));
    expect(onCreateCustomExercise).toHaveBeenCalledWith("strength");

    const targetBox = screen.getByTestId("routine-target-fields");
    expect(targetBox).toHaveAttribute("data-highlighted", "false");

    await user.click(screen.getByRole("button", { name: /back squat/i }));
    expect(targetBox).toHaveAttribute("data-highlighted", "true");
    expect(screen.getByText("Adjust targets before adding")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /add$/i }));
    expect(screen.getByRole("button", { name: /remove back squat/i })).toBeInTheDocument();
  });

  it("allows saving changes directly from step 1 when editing a routine", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <AppProviders>
        <RoutineBuilder
          title={ROUTINE.name}
          routine={ROUTINE}
          exercises={EXERCISES}
          submitLabel="Save changes"
          onCreateCustomExercise={vi.fn()}
          onSubmit={onSubmit}
          onOpenExercise={vi.fn()}
        />
      </AppProviders>,
    );

    const nameInput = screen.getByLabelText("Routine name");
    await user.clear(nameInput);
    await user.type(nameInput, "Lower Power");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Lower Power",
          exercises: [
            expect.objectContaining({
              exercise_id: 1,
              target_sets: 3,
              target_reps: 5,
              target_weight: 80,
            }),
          ],
        }),
        null,
      );
    });
  });

  it("shows Time/Distance toggle and IntensitySelect for Running, but hides Distance for Jump Rope", async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <RoutineBuilder
          exercises={EXERCISES}
          onCreateCustomExercise={vi.fn()}
          onSubmit={vi.fn().mockResolvedValue(undefined)}
          onOpenExercise={vi.fn()}
        />
      </AppProviders>,
    );

    await user.type(screen.getByLabelText("Routine name"), "Cardio Mix");
    await user.click(screen.getByRole("button", { name: "Next step" }));
    await user.click(await screen.findByText("Cardio"));

    await user.click(screen.getByRole("button", { name: /running/i }));
    const distanceLabel = screen.getByText("Distance");
    expect(distanceLabel).toBeInTheDocument();
    expect(distanceLabel.closest(".ant-segmented")).toHaveClass("ant-segmented-vertical");
    expect(screen.getByRole("combobox", { name: "Intensity" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /jump rope/i }));
    expect(screen.queryByText("Distance")).not.toBeInTheDocument();
  });
});
