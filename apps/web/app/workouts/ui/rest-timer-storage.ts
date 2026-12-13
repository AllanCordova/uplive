import {
  DEFAULT_REST_SECONDS,
  clampRestDuration,
  createIdleTimer,
  type RestTimerState,
} from "../domain/rest-timer";

const DURATION_KEY = "workout-rest-duration-seconds";
const sessionTimerKey = (sessionId: number) => `workout-session-${sessionId}-rest-timer`;

export function readPreferredRestDuration(): number {
  if (typeof localStorage === "undefined") return DEFAULT_REST_SECONDS;
  const raw = localStorage.getItem(DURATION_KEY);
  if (!raw) return DEFAULT_REST_SECONDS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? clampRestDuration(parsed) : DEFAULT_REST_SECONDS;
}

export function writePreferredRestDuration(seconds: number): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(DURATION_KEY, String(clampRestDuration(seconds)));
}

export function readSessionRestTimer(sessionId: number): RestTimerState {
  const fallback = createIdleTimer(readPreferredRestDuration());
  if (typeof localStorage === "undefined") return fallback;

  const raw = localStorage.getItem(sessionTimerKey(sessionId));
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw) as Partial<RestTimerState>;
    const status = parsed.status;
    if (
      (status !== "idle" && status !== "running" && status !== "paused") ||
      typeof parsed.durationSeconds !== "number"
    ) {
      return fallback;
    }

    const durationSeconds = clampRestDuration(parsed.durationSeconds);
    const remainingSeconds =
      typeof parsed.remainingSeconds === "number" && parsed.remainingSeconds >= 0
        ? Math.round(parsed.remainingSeconds)
        : durationSeconds;
    const endsAtMs =
      status === "running" && typeof parsed.endsAtMs === "number" ? parsed.endsAtMs : null;

    return { status, durationSeconds, endsAtMs, remainingSeconds };
  } catch {
    return fallback;
  }
}

export function writeSessionRestTimer(sessionId: number, state: RestTimerState): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(sessionTimerKey(sessionId), JSON.stringify(state));
}

export function clearSessionRestTimer(sessionId: number): void {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(sessionTimerKey(sessionId));
}
