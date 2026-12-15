import { describe, expect, it } from "vitest";
import { scheduleLabel } from "./habit";

describe("scheduleLabel", () => {
  it("uses short labels for every day and weekdays", () => {
    expect(scheduleLabel([0, 1, 2, 3, 4, 5, 6])).toBe("Every day");
    expect(scheduleLabel([1, 2, 3, 4, 5])).toBe("Weekdays");
    expect(scheduleLabel([1, 3, 5])).toBe("Mon, Wed, Fri");
  });
});
