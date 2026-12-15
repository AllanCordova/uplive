import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { AdaptiveSuggestion, BodyWeightLog } from "../domain/body-weight";
import { BodyWeightDrawer } from "./body-weight-drawer";

const sampleLogs: BodyWeightLog[] = [
  {
    id: 1,
    occurred_on: "2026-12-01",
    weight_kg: 80.5,
    notes: "Start",
    trend_kg: 80.5,
    delta_from_trend_kg: 0,
    created_at: "2026-12-01T07:00:00Z",
    updated_at: "2026-12-01T07:00:00Z",
  },
  {
    id: 2,
    occurred_on: "2026-12-14",
    weight_kg: 80.2,
    notes: "Morning fasted",
    trend_kg: 80.3,
    delta_from_trend_kg: -0.1,
    created_at: "2026-12-14T07:00:00Z",
    updated_at: "2026-12-14T07:00:00Z",
  },
];

const readySuggestion: AdaptiveSuggestion = {
  status: "ready",
  as_of_date: "2026-12-14",
  window_days: 28,
  logged_food_days: 16,
  required_food_days: 14,
  weight_logs_count: 6,
  required_weight_logs: 4,
  weight_span_days: 14,
  required_span_days: 7,
  avg_intake_kcal: 2300,
  estimated_tdee_kcal: 2300,
  weekly_weight_delta_kg: 0,
  current_goal: {
    calories_target: 2300,
    protein_target_g: 160,
    carbs_target_g: 250,
    fat_target_g: 70,
    goal_direction: "lose",
    weekly_rate_kg: 0.5,
    updated_at: "2026-12-14T00:00:00Z",
  },
  suggested_goal: {
    calories_target: 2050,
    protein_target_g: 160,
    carbs_target_g: 205,
    fat_target_g: 65,
  },
  delta_calories: -250,
  reason: "Based on 16 logged days and a 0 kg/wk trend, your estimated expenditure is ~2300 kcal/day.",
};

describe("BodyWeightDrawer", () => {
  it("logs a weigh-in, renders EMA trend chart, and only applies adaptive suggestion on explicit click", async () => {
    const user = userEvent.setup();
    const onUpsertWeight = vi.fn().mockResolvedValue(undefined);
    const onDeleteWeight = vi.fn().mockResolvedValue(undefined);
    const onUpdateGoal = vi.fn().mockResolvedValue(undefined);

    render(
      <AppProviders>
        <BodyWeightDrawer
          open
          defaultDate="2026-12-14"
          logs={sampleLogs}
          suggestion={readySuggestion}
          onClose={vi.fn()}
          onUpsertWeight={onUpsertWeight}
          onDeleteWeight={onDeleteWeight}
          onUpdateGoal={onUpdateGoal}
        />
      </AppProviders>,
    );

    expect(screen.getByText("80.2 kg")).toBeInTheDocument();
    expect(screen.getByText("80.3 kg")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /smoothed EMA trend chart/i })).toBeInTheDocument();
    expect(onUpdateGoal).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Save weight" }));
    await waitFor(() => {
      expect(onUpsertWeight).toHaveBeenCalledWith("2026-12-14", {
        weight_kg: 80.2,
        notes: null,
      });
    });

    await user.click(screen.getByRole("button", { name: "Apply targets" }));
    await waitFor(() => {
      expect(onUpdateGoal).toHaveBeenCalledWith({
        calories_target: 2050,
        protein_target_g: 160,
        carbs_target_g: 205,
        fat_target_g: 65,
        goal_direction: "lose",
        weekly_rate_kg: 0.5,
      });
    });
  });
});
