import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { HabitServices } from "../composition";
import { HabitCreatePage } from "./habit-create-page";

function makeServices(): HabitServices {
  return {
    listHabits: vi.fn(),
    createHabit: vi.fn().mockResolvedValue({ id: 1 }),
    updateHabit: vi.fn(),
    deleteHabit: vi.fn(),
    setCheckIn: vi.fn(),
    getStats: vi.fn(),
    getTodayOverview: vi.fn(),
  };
}

describe("HabitCreatePage", () => {
  it("opens the custom habit modal, submits a new habit, and returns to /habits", async () => {
    const user = userEvent.setup();
    const services = makeServices();

    render(
      <AppProviders>
        <MemoryRouter initialEntries={["/habits/new"]}>
          <Routes>
            <Route path="/habits" element={<div>Habits list</div>} />
            <Route
              path="/habits/new"
              element={<HabitCreatePage existingTitles={[]} services={services} />}
            />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: /create custom habit/i }));
    await user.type(screen.getByLabelText("Title"), "Practice guitar");
    await user.click(screen.getByRole("button", { name: "Create habit" }));

    await waitFor(() => {
      expect(services.createHabit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Practice guitar",
          category: "general",
          schedule_days: [1, 2, 3, 4, 5],
          target_per_day: 1,
        }),
      );
    });
    expect(await screen.findByText("Habits list")).toBeInTheDocument();
  });
});
