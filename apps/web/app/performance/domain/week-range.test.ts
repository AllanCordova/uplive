import { describe, expect, it } from "vitest";
import { shiftIsoDate, weekRangeContaining } from "./week-range";

describe("weekRangeContaining", () => {
  it("starts the week on Monday for a Tuesday", () => {
    expect(weekRangeContaining("2026-12-15")).toEqual({ from: "2026-12-14", to: "2026-12-20" });
  });

  it("keeps Sunday inside the same Monday week", () => {
    expect(weekRangeContaining("2026-12-20")).toEqual({ from: "2026-12-14", to: "2026-12-20" });
    expect(shiftIsoDate("2026-12-14", 7)).toBe("2026-12-21");
  });
});
