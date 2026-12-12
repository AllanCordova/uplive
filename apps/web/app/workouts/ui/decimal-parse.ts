export function formatDecimal(value: number | null) {
  return value == null ? "" : String(value);
}

export function parseDecimal(text: string, integer = false): number | null {
  const normalized = text.trim().replace(",", ".");
  if (!normalized || normalized === "." || normalized === "-") return null;
  const value = integer ? Number.parseInt(normalized, 10) : Number(normalized);
  return Number.isFinite(value) ? value : null;
}
