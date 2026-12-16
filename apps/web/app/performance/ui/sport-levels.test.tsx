import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { SportPractice } from "../domain/sport-practice";
import { SportLevels } from "./sport-levels";

const practice = {
  activities: [
    {
      name: "Soccer",
      hours: 18,
      level: 4,
      sessions: [
        { id: 9, occurred_on: "2026-12-16", duration_seconds: 18 * 3600, distance_km: 0 },
      ],
      milestones: [],
    },
  ],
  activity_names: ["Soccer"],
} satisfies SportPractice;

describe("SportLevels", () => {
  it("links each logged sport to its detail", () => {
    render(
      <MemoryRouter>
        <SportLevels practice={practice} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: /Soccer/ })).toHaveAttribute("href", "/performance/sports/Soccer");
    expect(screen.getByText("Level 4 · 18 h")).toBeInTheDocument();
  });
});
