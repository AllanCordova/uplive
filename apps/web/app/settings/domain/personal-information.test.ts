import { describe, expect, it } from "vitest";
import { currentWeight, personalInformationSchema, toPersonalInformationSave } from "./personal-information";

const filled = {
  name: "Ada",
  email: "ada@example.com",
  sex: "female" as const,
  age_years: 30,
  height_cm: 170,
  weight_kg: 62,
  current_password: "",
  password: "",
  password_confirmation: "",
};

describe("personal information", () => {
  it("keeps a blank password out of the save", () => {
    const parsed = personalInformationSchema.parse(filled);
    expect(toPersonalInformationSave(parsed).password).toBeNull();
  });

  it("asks for the current password when a new one is typed", () => {
    const parsed = personalInformationSchema.safeParse({ ...filled, password: "password2" });
    expect(parsed.success).toBe(false);
  });

  it("prefers today's weight over an older log", () => {
    expect(currentWeight([
      { occurred_on: "2026-12-01", weight_kg: 80 },
      { occurred_on: "2026-12-17", weight_kg: 79 },
    ], "2026-12-17")).toBe(79);
  });
});
