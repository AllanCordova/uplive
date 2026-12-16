import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "../theme/app-providers";
import { BackButton } from "./back-button";

describe("BackButton", () => {
  beforeEach(() => {
    window.history.replaceState({ idx: 0 }, "");
  });

  it("navigates to fallbackTo when there is no in-app history", async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <MemoryRouter initialEntries={["/workouts/exercises/1"]}>
          <Routes>
            <Route path="/workouts/exercises" element={<div>Exercise library</div>} />
            <Route
              path="/workouts/exercises/:id"
              element={<BackButton fallbackTo="/workouts/exercises" label="Back" />}
            />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Exercise library")).toBeInTheDocument();
  });

  it("goes back in history when in-app history exists", async () => {
    const user = userEvent.setup();
    window.history.replaceState({ idx: 1 }, "");

    render(
      <AppProviders>
        <MemoryRouter initialEntries={["/workouts/routines/1", "/workouts/exercises/1"]} initialIndex={1}>
          <Routes>
            <Route path="/workouts/routines/:id" element={<div>Routine detail</div>} />
            <Route path="/workouts/exercises" element={<div>Exercise library</div>} />
            <Route
              path="/workouts/exercises/:id"
              element={<BackButton fallbackTo="/workouts/exercises" label="Back" />}
            />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Routine detail")).toBeInTheDocument();
  });

  it("ignores a fixed destination when the previous route is in the app", async () => {
    const user = userEvent.setup();
    window.history.replaceState({ idx: 1 }, "");

    render(
      <AppProviders>
        <MemoryRouter initialEntries={["/performance/sports/Soccer", "/workouts/sessions/1"]} initialIndex={1}>
          <Routes>
            <Route path="/performance/sports/:name" element={<div>Sport detail</div>} />
            <Route path="/workouts" element={<div>Workouts home</div>} />
            <Route
              path="/workouts/sessions/:id"
              element={<BackButton to="/workouts" label="Back" />}
            />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Sport detail")).toBeInTheDocument();
  });
});
