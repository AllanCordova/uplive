import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { EnergyDay } from "../domain/energy-balance";
import { EnergyBalanceChart } from "./energy-balance-chart";

const days: EnergyDay[] = ["2026-12-14", "2026-12-15"].map((date, index) => ({
  date,
  eaten_kcal: 400 + index,
  basal_kcal: 1780,
  workout_kcal: index === 1 ? 512 : 0,
  spent_kcal: 1780,
  balance_kcal: -1380,
  workout_note: null,
  calories_target: 2000,
  displayed_calories_target: 2000,
}));

describe("EnergyBalanceChart", () => {
  it("names both calorie series", () => {
    render(<EnergyBalanceChart days={days} />);
    expect(screen.getByRole("img", { name: "Calories eaten and calories spent" })).toBeInTheDocument();
    expect(screen.getByText("Calories eaten")).toBeInTheDocument();
    expect(screen.getByText("Calories spent")).toBeInTheDocument();
  });
});
