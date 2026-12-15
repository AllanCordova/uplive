import type { TaskColor } from "./task";

/** Google Tasks–style pastel surfaces keyed by stored color token. */
export const TASK_COLOR_SURFACE: Record<TaskColor, string> = {
  none: "#ffffff",
  red: "#fce8e6",
  orange: "#fef7e0",
  yellow: "#feefc3",
  green: "#e6f4ea",
  blue: "#e8f0fe",
  purple: "#f3e8fd",
  gray: "#f1f3f4",
};

export const TASK_COLOR_SWATCH: Record<TaskColor, string> = {
  none: "#ffffff",
  red: "#ea4335",
  orange: "#fa903e",
  yellow: "#fbbc04",
  green: "#34a853",
  blue: "#4285f4",
  purple: "#a142f4",
  gray: "#9aa0a6",
};
