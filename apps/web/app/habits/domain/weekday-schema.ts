import { z } from "zod";
import type { Weekday } from "./habit";

export const weekdaySchema: z.ZodType<Weekday> = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
]);
