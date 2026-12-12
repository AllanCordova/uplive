export function minutesFromSeconds(seconds: number | null | undefined) {
  if (seconds == null) return null;
  return Math.round(seconds / 60);
}

export function secondsFromMinutes(minutes: number | null | undefined) {
  if (minutes == null) return null;
  return minutes * 60;
}
