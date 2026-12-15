export const DEFAULT_REST_SECONDS = 90;
export const MIN_REST_SECONDS = 15;
export const MAX_REST_SECONDS = 600;
export const REST_STEP_SECONDS = 15;
export const REST_PRESETS = [60, 90, 120, 180] as const;

export type RestTimerStatus = "idle" | "running" | "paused";

export type RestTimerState = {
  status: RestTimerStatus;
  durationSeconds: number;
  endsAtMs: number | null;
  remainingSeconds: number;
};

export function clampRestDuration(seconds: number): number {
  if (!Number.isFinite(seconds)) return DEFAULT_REST_SECONDS;
  return Math.min(MAX_REST_SECONDS, Math.max(MIN_REST_SECONDS, Math.round(seconds)));
}

export function createIdleTimer(durationSeconds = DEFAULT_REST_SECONDS): RestTimerState {
  const duration = clampRestDuration(durationSeconds);
  return {
    status: "idle",
    durationSeconds: duration,
    endsAtMs: null,
    remainingSeconds: duration,
  };
}

export function startRestTimer(durationSeconds: number, nowMs: number): RestTimerState {
  const duration = clampRestDuration(durationSeconds);
  return {
    status: "running",
    durationSeconds: duration,
    endsAtMs: nowMs + duration * 1000,
    remainingSeconds: duration,
  };
}

export function getRemainingSeconds(state: RestTimerState, nowMs: number): number {
  if (state.status !== "running" || state.endsAtMs == null) {
    return Math.max(0, state.remainingSeconds);
  }
  return Math.max(0, Math.ceil((state.endsAtMs - nowMs) / 1000));
}

export function isTimerFinished(state: RestTimerState, nowMs: number): boolean {
  return state.status === "running" && getRemainingSeconds(state, nowMs) === 0;
}

export function pauseRestTimer(state: RestTimerState, nowMs: number): RestTimerState {
  if (state.status !== "running") return state;
  return {
    ...state,
    status: "paused",
    endsAtMs: null,
    remainingSeconds: getRemainingSeconds(state, nowMs),
  };
}

export function resumeRestTimer(state: RestTimerState, nowMs: number): RestTimerState {
  if (state.status !== "paused") return state;
  const remaining = Math.max(0, state.remainingSeconds);
  if (remaining === 0) return createIdleTimer(state.durationSeconds);
  return {
    ...state,
    status: "running",
    endsAtMs: nowMs + remaining * 1000,
    remainingSeconds: remaining,
  };
}

export function setRestDuration(state: RestTimerState, durationSeconds: number): RestTimerState {
  const duration = clampRestDuration(durationSeconds);
  if (state.status === "idle") {
    return createIdleTimer(duration);
  }
  return { ...state, durationSeconds: duration };
}

export function adjustRestTimer(
  state: RestTimerState,
  deltaSeconds: number,
  nowMs: number,
): RestTimerState {
  if (state.status === "idle") {
    return createIdleTimer(state.durationSeconds + deltaSeconds);
  }

  const currentRemaining = getRemainingSeconds(state, nowMs);
  const nextRemaining = Math.min(MAX_REST_SECONDS, Math.max(0, currentRemaining + deltaSeconds));
  const nextDuration = Math.max(state.durationSeconds, nextRemaining);

  if (state.status === "running") {
    return {
      status: "running",
      durationSeconds: nextDuration,
      endsAtMs: nowMs + nextRemaining * 1000,
      remainingSeconds: nextRemaining,
    };
  }

  return {
    status: "paused",
    durationSeconds: nextDuration,
    endsAtMs: null,
    remainingSeconds: nextRemaining,
  };
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
