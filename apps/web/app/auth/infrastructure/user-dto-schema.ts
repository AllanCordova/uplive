import { z } from "zod";
import type { User } from "../domain/user";

export const userDtoSchema: z.ZodType<User> = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  email_verified: z.boolean(),
});
