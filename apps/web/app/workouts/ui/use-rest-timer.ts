import { useEffect, useRef, useState } from "react";
import {
  adjustRestTimer,
  createIdleTimer,
  pauseRestTimer,
  resumeRestTimer,
  setRestDuration,
  startRestTimer,
  type RestTimerState,
} from "../domain/rest-timer";
import {
  clearSessionRestTimer,
  readSessionRestTimer,
  writePreferredRestDuration,
  writeSessionRestTimer,
} from "./rest-timer-storage";

const TICK_MS = 500;

export function useRestTimer(sessionId: number) {
  const [timer, setTimer] = useState<RestTimerState>(() => readSessionRestTimer(sessionId));
  const [nowMs, setNowMs] = useState(() => Date.now());
  const timerRef = useRef(timer);

  useEffect(() => {
    timerRef.current = timer;
  }, [timer]);

  useEffect(() => {
    if (timer.status !== "running") return;
    const interval = window.setInterval(() => setNowMs(Date.now()), TICK_MS);
    return () => window.clearInterval(interval);
  }, [timer.status]);

  function commit(next: RestTimerState) {
    timerRef.current = next;
    setTimer(next);
    setNowMs(Date.now());
    writeSessionRestTimer(sessionId, next);
  }

  return {
    timer,
    nowMs,
    start: () => commit(startRestTimer(timerRef.current.durationSeconds, Date.now())),
    pause: () => commit(pauseRestTimer(timerRef.current, Date.now())),
    resume: () => commit(resumeRestTimer(timerRef.current, Date.now())),
    reset: () => commit(createIdleTimer(timerRef.current.durationSeconds)),
    adjust: (deltaSeconds: number) => {
      const next = adjustRestTimer(timerRef.current, deltaSeconds, Date.now());
      if (timerRef.current.status === "idle") writePreferredRestDuration(next.durationSeconds);
      commit(next);
    },
    selectPreset: (seconds: number) => {
      writePreferredRestDuration(seconds);
      commit(setRestDuration(timerRef.current, seconds));
    },
    clear: () => clearSessionRestTimer(sessionId),
  };
}
