import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { EnergyDay } from "../domain/energy-balance";
import { EnergyBalanceChart } from "./energy-balance-chart";

const days: EnergyDay[] = ["2026-12-14", "2026-12-15", "2026-12-16"].map((date, index) => ({
  date,
  eaten_kcal: index === 2 ? 0 : 400 + index,
  basal_kcal: index === 2 ? 0 : 1780,
  workout_kcal: index === 1 ? 512 : 0,
  spent_kcal: index === 2 ? 0 : 1780,
  balance_kcal: index === 2 ? 0 : -1380,
  workout_note: null,
  calories_target: 2000,
  displayed_calories_target: 2000,
}));

describe("EnergyBalanceChart", () => {
  it("draws eaten and spent bars and leaves future days empty", () => {
    const { container } = render(<EnergyBalanceChart days={days} today="2026-12-15" dailyTarget={2000} />);
    expect(screen.getByRole("img", { name: "Weekly calories eaten versus spent grouped bar chart" })).toBeInTheDocument();
    expect(screen.getByText("Daily target (2,000 kcal)")).toBeInTheDocument();
    expect(container.querySelectorAll("rect[data-series='eaten']")).toHaveLength(2);
    expect(container.querySelector("rect[data-date='2026-12-16']")).toBeNull();
  });
});
