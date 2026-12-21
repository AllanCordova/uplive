import { z } from "zod";
import { USER_ROLES } from "../../auth/domain/user";
import type { TeacherUser } from "../domain/teacher-user";

export const accessLinkDtoSchema = z.object({
  url: z.string().url(),
});

export const teacherUserDtoSchema: z.ZodType<TeacherUser> = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  email_verified: z.boolean(),
  role: z.enum(USER_ROLES),
});

export const teacherUsersDtoSchema = z.array(teacherUserDtoSchema);
