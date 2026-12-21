import type { UserRole } from "../../auth/domain/user";

export type TeacherUser = {
  id: number;
  name: string;
  email: string;
  email_verified: boolean;
  role: UserRole;
};
