import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { Routine } from "../../workouts/domain/workout";
import { TeacherRoutineList } from "./teacher-routine-list";

const ROUTINE: Routine = {
  id: 4,
  name: "Push",
  notes: null,
  cover_url: null,
  position: 0,
  archived: false,
  schedule_days: [1, 3, 5],
  repeats: true,
  habit_id: null,
  exercises: [
    {
      id: 8,
      exercise_id: 2,
      exercise_name: "Bench Press",
      measure_kind: "weight_reps",
      position: 0,
      target_sets: 3,
      target_reps: 8,
      target_weight: 40,
      target_duration_seconds: null,
      target_distance_km: null,
      target_intensity: null,
    },
  ],
  created_at: "2026-12-21T00:00:00Z",
  updated_at: "2026-12-21T00:00:00Z",
};

describe("TeacherRoutineList", () => {
  it("links to the student routine and deletes after confirmation", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn().mockResolvedValue(undefined);

    render(
      <AppProviders>
        <MemoryRouter>
          <TeacherRoutineList userId={9} routines={[ROUTINE]} onDelete={onDelete} />
        </MemoryRouter>
      </AppProviders>,
    );

    expect(screen.getByText("Push")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View" })).toHaveAttribute("href", "/teacher/users/9/routines/4");

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(within(screen.getByRole("tooltip")).getByRole("button", { name: "Delete" }));

    expect(onDelete).toHaveBeenCalledWith(ROUTINE);
  });
});
