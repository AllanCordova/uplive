import { z } from "zod";
import { changePasswordSchema } from "../../auth/domain/auth-schemas";

export type Sex = "male" | "female";

export type BodyDetails = {
  sex: Sex | null;
  age_years: number | null;
  height_cm: number | null;
  weight_kg: number | null;
};

export type PersonalInformationInput = {
  name: string;
  email: string;
  sex: Sex | null;
  age_years: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  current_password: string;
  password: string;
  password_confirmation: string;
};

export type PersonalInformationSave = {
  name: string;
  email: string;
  sex: Sex | null;
  age_years: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  password: {
    current_password: string;
    password: string;
    password_confirmation: string;
  } | null;
};

export type SavePersonalInformationResult = {
  emailVerified: boolean;
  signedOut: boolean;
};

const emptyNumber = (value: unknown) => (value === "" || value == null ? null : value);

export const personalInformationSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.string().trim().email("Enter a valid email"),
    sex: z.preprocess(
      (value) => (value === "" || value == null ? null : value),
      z.enum(["male", "female"]).nullable(),
    ),
    age_years: z.preprocess(emptyNumber, z.number().int().min(13, "Age must be 13 to 100").max(100).nullable()),
    height_cm: z.preprocess(emptyNumber, z.number().min(120, "Height must be 120 to 230 cm").max(230).nullable()),
    weight_kg: z.preprocess(emptyNumber, z.number().gt(20, "Weight must be greater than 20 kg").lte(400).nullable()),
    current_password: z.string(),
    password: z.string(),
    password_confirmation: z.string(),
  })
  .superRefine((value, context) => {
    const touched = [value.current_password, value.password, value.password_confirmation].some((item) => item.trim() !== "");
    if (!touched) return;
    const parsed = changePasswordSchema.safeParse(value);
    if (parsed.success) return;
    for (const issue of parsed.error.issues) {
      context.addIssue({ code: "custom", message: issue.message, path: issue.path });
    }
  });

export function toPersonalInformationSave(input: PersonalInformationInput): PersonalInformationSave {
  const touched = [input.current_password, input.password, input.password_confirmation].some((item) => item.trim() !== "");
  return {
    name: input.name.trim(),
    email: input.email.trim(),
    sex: input.sex,
    age_years: input.age_years,
    height_cm: input.height_cm,
    weight_kg: input.weight_kg,
    password: touched
      ? {
          current_password: input.current_password,
          password: input.password,
          password_confirmation: input.password_confirmation,
        }
      : null,
  };
}

export function currentWeight(logs: { occurred_on: string; weight_kg: number }[], today: string) {
  const todayLog = logs.find((log) => log.occurred_on === today);
  if (todayLog) return todayLog.weight_kg;
  const latest = [...logs].sort((left, right) => right.occurred_on.localeCompare(left.occurred_on))[0];
  return latest?.weight_kg ?? null;
}
