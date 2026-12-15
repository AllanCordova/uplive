import { describe, expect, it } from "vitest";
import { formatIntensityLabel, intensityLevelFor } from "./intensity-levels";

describe("intensityLevels", () => {
  it("maps every 1..10 numeric value to its descriptive tier", () => {
    expect(intensityLevelFor(1)?.label).toBe("Easy");
    expect(intensityLevelFor(2)?.label).toBe("Easy");
    expect(intensityLevelFor(3)?.label).toBe("Light");
    expect(intensityLevelFor(4)?.label).toBe("Light");
    expect(intensityLevelFor(5)?.label).toBe("Moderate");
    expect(intensityLevelFor(6)?.label).toBe("Moderate");
    expect(intensityLevelFor(7)?.label).toBe("Hard");
    expect(intensityLevelFor(8)?.label).toBe("Hard");
    expect(intensityLevelFor(9)?.label).toBe("All-Out");
    expect(intensityLevelFor(10)?.label).toBe("All-Out");
  });

  it("handles null and undefined values safely", () => {
    expect(intensityLevelFor(null)).toBeNull();
    expect(intensityLevelFor(undefined)).toBeNull();
    expect(formatIntensityLabel(null)).toBe("—");
    expect(formatIntensityLabel(8)).toBe("Hard");
  });
});
