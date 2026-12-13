import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { WorkoutSession } from "../domain/workout";
import { CompletedTodayCard } from "./completed-today-card";

const completedSession: WorkoutSession = {
  id: 12,
  routine_id: 3,
  linked_habit_id: 5,
  habit_incremented: true,
  name: "Push",
  status: "completed",
  occurred_on: "2026-12-12",
  started_at: "2026-12-12T10:00:00Z",
  completed_at: "2026-12-12T10:45:00Z",
  created_at: "2026-12-12T10:00:00Z",
  updated_at: "2026-12-12T10:45:00Z",
  exercises: [],
};

describe("CompletedTodayCard", () => {
  it("confirms and invokes onUndo for a completed workout session", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn().mockResolvedValue(undefined);

    render(
      <AppProviders>
        <CompletedTodayCard sessions={[completedSession]} busy={false} onUndo={onUndo} />
      </AppProviders>,
    );

    expect(screen.getByText("Push · 0 exercises")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    const confirmButtons = screen.getAllByRole("button", { name: "Undo" });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    expect(onUndo).toHaveBeenCalledWith(12);
  });
});
