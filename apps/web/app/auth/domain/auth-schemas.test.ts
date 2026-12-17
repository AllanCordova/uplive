import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema } from "./auth-schemas";

describe("auth schemas", () => {
  it("requires matching passwords on sign up", () => {
    const result = signUpSchema.safeParse({
      name: "Ada",
      email: "ada@example.com",
      password: "password1",
      password_confirmation: "password2",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid sign-in payload", () => {
    expect(
      signInSchema.parse({ email: "ada@example.com", password: "password1" }),
    ).toEqual({ email: "ada@example.com", password: "password1" });
  });

  it("explains a blank sign-in instead of a type error", () => {
    const result = signInSchema.safeParse({});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toEqual([
        "Enter a valid email",
        "Password is required",
      ]);
    }
  });
});
