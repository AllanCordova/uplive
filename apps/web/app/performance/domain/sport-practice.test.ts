import { describe, expect, it } from "vitest";
import { formatPractice, hoursUntilNextLevel, sessionHistoryPath } from "./sport-practice";

describe("formatPractice", () => {
  it("shows the level beside the logged hours", () => {
    expect(formatPractice(4, 18)).toBe("Level 4 · 18 h");
    expect(hoursUntilNextLevel(4, 18)).toBe(7);
    expect(sessionHistoryPath("Jump Rope")).toBe("/workouts/history?activity=Jump%20Rope");
  });
});
