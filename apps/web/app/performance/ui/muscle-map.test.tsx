import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { StrengthProgress } from "../domain/strength-progress";
import { MuscleMap } from "./muscle-map";

vi.mock("./muscle-figure", () => ({
  MuscleFigure: () => <div data-testid="muscle-figure" />,
}));

const muscles: StrengthProgress["muscles"] = {
  chest: "high",
  back: "neutral",
  shoulders: "low",
  arms: "mid",
  legs: "neutral",
  core: "neutral",
};

describe("MuscleMap", () => {
  it("names each region and its recent stimulus", () => {
    render(<MuscleMap muscles={muscles} />);
    expect(screen.getByRole("img", { name: "Recent muscle stimulus" })).toBeInTheDocument();
    expect(screen.getByText("Chest · high")).toBeInTheDocument();
    expect(screen.getByText("Back · neutral")).toBeInTheDocument();
    expect(screen.getByText("Arms · mid")).toBeInTheDocument();
  });
});
