export const USER_ROLES = ["member", "teacher"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export type User = {
  id: number;
  name: string;
  email: string;
  email_verified: boolean;
  role: UserRole;
};

export function isTeacher(user: User) {
  return user.role === "teacher";
}

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type ChangePasswordInput = {
  current_password: string;
  password: string;
  password_confirmation: string;
};

export type ResetPasswordInput = {
  token: string;
  password: string;
  password_confirmation: string;
};
