import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { PerformanceServices } from "../composition";
import type { EnergyBalance, PerformanceSettings } from "../domain/energy-balance";
import type { SportPractice } from "../domain/sport-practice";
import type { StrengthProgress } from "../domain/strength-progress";
import { PerformanceView } from "./performance-view";

const BALANCE: EnergyBalance = {
  from: "2026-12-14",
  to: "2026-12-20",
  include_workout_calories_in_target: false,
  profile_complete: true,
  notes: [],
  eaten_kcal: 3800,
  spent_kcal: 4400,
  balance_kcal: -600,
  days: [
    { date: "2026-12-14", eaten_kcal: 1900, basal_kcal: 1750, workout_kcal: 300, spent_kcal: 2050, balance_kcal: -150, workout_note: null, calories_target: 2000, displayed_calories_target: 2000 },
    { date: "2026-12-15", eaten_kcal: 1900, basal_kcal: 1750, workout_kcal: 600, spent_kcal: 2350, balance_kcal: -450, workout_note: null, calories_target: 2000, displayed_calories_target: 2000 },
  ],
};

const SETTINGS: PerformanceSettings = {
  sex: "male",
  age_years: 28,
  height_cm: 180,
  include_workout_calories_in_target: false,
  profile_complete: true,
};

const STRENGTH: StrengthProgress = {
  from: "2026-11-19",
  to: "2026-12-16",
  score: 3200,
  volume_load: 2900,
  progression_hits: 3,
  protein_bonus_days: 4,
  days: [],
  muscles: { chest: "mid", back: "high", shoulders: "low", arms: "neutral", legs: "high", core: "neutral" },
  muscle_sets: { chest: 5, back: 8, shoulders: 2, arms: 0, legs: 9, core: 0 },
};

const SPORTS: SportPractice = {
  activities: [
    {
      name: "Tennis",
      hours: 4,
      level: 2,
      sessions: [{ id: 31, occurred_on: "2026-12-12", duration_seconds: 14400, distance_km: 0 }],
      milestones: [{ id: 1, activity_name: "Tennis", title: "10h rally streak", distance_km: null, duration_seconds: 36000, status: "open", completed_on: null }],
    },
    {
      name: "Running",
      hours: 18,
      level: 4,
      sessions: [{ id: 32, occurred_on: "2026-12-14", duration_seconds: 3600, distance_km: 10 }],
      milestones: [],
    },
  ],
  activity_names: ["Tennis", "Running"],
};

const SERVICES = {
  getSettings: vi.fn(),
  updateSettings: vi.fn(),
  getEnergyBalance: vi.fn(),
  getStrength: vi.fn(),
  getSports: vi.fn(),
  createMilestone: vi.fn(),
  completeMilestone: vi.fn(),
  deleteMilestone: vi.fn(),
} as unknown as PerformanceServices;

describe("PerformanceGraphView integration", () => {
  it("toggles to Obsidian graph view, drills into Sports -> Tennis, and switches back to dashboard", async () => {
    const user = userEvent.setup();
    const loadGraphData = vi.fn().mockResolvedValue({
      habits: [
        { id: 1, title: "Hydrate", description: null, color: "blue", category: "health", schedule_days: [0, 1, 2, 3, 4, 5, 6], archived: false, position: 0, target_per_day: 1, current_streak: 5, best_streak: 9, today_count: 1, created_at: "", updated_at: "" },
      ],
      tasks: [
        { id: 2, title: "Restring racket", description: null, position: 0, status: "pending", completed_at: null, due_at: null, priority: "high", starred: false, color: "none", created_at: "", updated_at: "" },
      ],
    });

    render(
      <MemoryRouter>
        <AppProviders>
          <PerformanceView
            userName="Allan"
            initialBalance={BALANCE}
            initialSettings={SETTINGS}
            strength={STRENGTH}
            sports={SPORTS}
            todayIso="2026-12-16"
            services={SERVICES}
            loadGraphData={loadGraphData}
          />
        </AppProviders>
      </MemoryRouter>,
    );

    expect(screen.getByText("Sport practice")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /graph view/i }));
    await waitFor(() => expect(loadGraphData).toHaveBeenCalledTimes(1));

    const explorer = screen.getByLabelText("Performance graph explorer");
    expect(explorer).toBeInTheDocument();
    expect(explorer).toHaveAttribute("data-fullscreen", "false");

    await user.click(screen.getByRole("button", { name: "Enter fullscreen" }));
    expect(explorer).toHaveAttribute("data-fullscreen", "true");
    expect(screen.getByRole("button", { name: "Exit fullscreen" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(explorer).toHaveAttribute("data-fullscreen", "false");

    expect(screen.getByRole("button", { name: /^Sports:/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Strength:/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Nutrition:/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Habits:/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Schedule:/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Sports:/ }));
    const tennisNode = await screen.findByRole("button", { name: "Tennis: Level 2 · 4 h" });
    expect(tennisNode).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Running: Level 4 · 18 h" })).toBeInTheDocument();

    await user.click(tennisNode);
    expect(await screen.findByRole("button", { name: "2026-12-12: 240 min" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10h rally streak: Open milestone" })).toBeInTheDocument();

    const breadcrumbs = screen.getByRole("navigation", { name: "Graph breadcrumbs" });
    expect(breadcrumbs).toHaveTextContent("upLive/Sports/Tennis");

    await user.click(screen.getByRole("button", { name: "upLive" }));
    expect(await screen.findByRole("button", { name: /^Schedule:/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /dashboard/i }));
    expect(screen.getByText("Sport practice")).toBeInTheDocument();
  });
});
