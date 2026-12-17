import { z } from "zod";

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

const emailSchema = z.preprocess(
  text,
  z.string().trim().email("Enter a valid email"),
);

const passwordSchema = z.preprocess(
  text,
  z.string().min(8, "Password must be at least 8 characters"),
);

export const signUpSchema = z
  .object({
    name: z.preprocess(text, z.string().trim().min(1, "Name is required")),
    email: emailSchema,
    password: passwordSchema,
    password_confirmation: z.preprocess(text, z.string()),
  })
  .refine((value) => value.password === value.password_confirmation, {
    message: "Passwords must match",
    path: ["password_confirmation"],
  });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.preprocess(text, z.string().min(1, "Password is required")),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    password_confirmation: z.preprocess(text, z.string()),
  })
  .refine((value) => value.password === value.password_confirmation, {
    message: "Passwords must match",
    path: ["password_confirmation"],
  });

export const changePasswordSchema = z
  .object({
    current_password: z.preprocess(text, z.string().min(1, "Current password is required")),
    password: passwordSchema,
    password_confirmation: z.preprocess(text, z.string()),
  })
  .refine((value) => value.password === value.password_confirmation, {
    message: "Passwords must match",
    path: ["password_confirmation"],
  });
