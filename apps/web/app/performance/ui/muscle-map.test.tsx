import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { StrengthProgress } from "../domain/strength-progress";
import { MuscleSilhouette } from "./muscle-silhouette";

const progress = {
  from: "2026-11-18",
  to: "2026-12-15",
  score: 500,
  volume_load: 500,
  progression_hits: 0,
  protein_bonus_days: 0,
  days: [],
  muscles: { chest: "high", back: "neutral", shoulders: "low", arms: "mid", legs: "neutral", core: "neutral" },
  muscle_sets: { chest: 8, back: 0, shoulders: 2, arms: 4, legs: 0, core: 0 },
} satisfies StrengthProgress;

describe("MuscleSilhouette", () => {
  it("shows front and back views and each region", () => {
    render(<MuscleSilhouette progress={progress} />);
    expect(screen.getByRole("img", { name: "Front muscle map" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Back muscle map" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /chest/i })).toHaveTextContent(/high/i);
    expect(screen.getByRole("button", { name: /back/i })).toHaveTextContent(/neutral/i);
  });
});
