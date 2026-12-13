const keyFor = (sessionId: number) => `workout-session-${sessionId}-exercise`;

export function readExerciseIndex(sessionId: number, count: number) {
  if (count <= 0 || typeof localStorage === "undefined") return 0;
  const index = Number(localStorage.getItem(keyFor(sessionId)));
  if (!Number.isInteger(index) || index < 0 || index >= count) return 0;
  return index;
}

export function writeExerciseIndex(sessionId: number, index: number) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(keyFor(sessionId), String(index));
}

export function clearExerciseIndex(sessionId: number) {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(keyFor(sessionId));
}
