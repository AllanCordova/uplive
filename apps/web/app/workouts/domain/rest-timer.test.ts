import { describe, expect, it } from "vitest";
import { formatPreviousSet } from "./previous-set-label";
import {
  DEFAULT_REST_SECONDS,
  adjustRestTimer,
  createIdleTimer,
  formatCountdown,
  getRemainingSeconds,
  isTimerFinished,
  pauseRestTimer,
  resumeRestTimer,
  setRestDuration,
  startRestTimer,
} from "./rest-timer";

describe("rest-timer", () => {
  it("counts down from start and reaches rest complete", () => {
    const started = startRestTimer(90, 1_000);
    expect(getRemainingSeconds(started, 1_000)).toBe(90);
    expect(getRemainingSeconds(started, 31_000)).toBe(60);
    expect(isTimerFinished(started, 31_000)).toBe(false);

    expect(getRemainingSeconds(started, 91_000)).toBe(0);
    expect(isTimerFinished(started, 91_000)).toBe(true);
  });

  it("pauses and resumes from remaining seconds", () => {
    const started = startRestTimer(90, 10_000);
    const paused = pauseRestTimer(started, 40_000);
    expect(paused.status).toBe("paused");
    expect(paused.remainingSeconds).toBe(60);

    const resumed = resumeRestTimer(paused, 100_000);
    expect(resumed.status).toBe("running");
    expect(getRemainingSeconds(resumed, 120_000)).toBe(40);
  });

  it("adjusts duration when idle and remaining time when running", () => {
    const idle = createIdleTimer(DEFAULT_REST_SECONDS);
    expect(adjustRestTimer(idle, 15, 0).durationSeconds).toBe(105);

    const running = startRestTimer(60, 0);
    const extended = adjustRestTimer(running, 15, 30_000);
    expect(getRemainingSeconds(extended, 30_000)).toBe(45);

    const shortened = adjustRestTimer(running, -45, 30_000);
    expect(getRemainingSeconds(shortened, 30_000)).toBe(0);
  });

  it("updates preset duration and formats MM:SS", () => {
    const updated = setRestDuration(createIdleTimer(90), 120);
    expect(updated.durationSeconds).toBe(120);
    expect(updated.remainingSeconds).toBe(120);
    expect(formatCountdown(125)).toBe("02:05");
    expect(formatCountdown(0)).toBe("00:00");
  });
});

describe("formatPreviousSet", () => {
  it("formats each measure kind and falls back to em dash", () => {
    expect(formatPreviousSet(null, "weight_reps")).toBe("—");
    expect(
      formatPreviousSet({ weight: 80, reps: 10, duration_seconds: null, distance_km: null, intensity: null }, "weight_reps"),
    ).toBe("80 kg × 10");
    expect(
      formatPreviousSet({ weight: null, reps: 12, duration_seconds: null, distance_km: null, intensity: null }, "reps_only"),
    ).toBe("12 reps");
    expect(
      formatPreviousSet({ weight: null, reps: null, duration_seconds: 60, distance_km: null, intensity: null }, "duration"),
    ).toBe("60 sec");
    expect(
      formatPreviousSet(
        { weight: null, reps: null, duration_seconds: 1200, distance_km: null, intensity: 7 },
        "intensity_duration",
      ),
    ).toBe("Hard · 20 min");
    expect(
      formatPreviousSet(
        { weight: null, reps: null, duration_seconds: null, distance_km: 5, intensity: 6 },
        "intensity_duration",
      ),
    ).toBe("Moderate · 5 km");
  });
});
