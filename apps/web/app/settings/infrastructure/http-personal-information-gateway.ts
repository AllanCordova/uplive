import type { AxiosInstance } from "axios";
import { z } from "zod";
import { userDtoSchema } from "../../auth/infrastructure/user-dto-schema";
import type { PersonalInformationGateway } from "../domain/personal-information-gateway";
import type { BodyDetails, PersonalInformationSave } from "../domain/personal-information";
import { currentWeight } from "../domain/personal-information";

const bodySchema = z.object({
  sex: z.enum(["male", "female"]).nullable(),
  age_years: z.number().nullable(),
  height_cm: z.number().nullable(),
});

const weightLogSchema = z.object({
  occurred_on: z.string(),
  weight_kg: z.coerce.number(),
});

export class HttpPersonalInformationGateway implements PersonalInformationGateway {
  constructor(private readonly http: AxiosInstance) {}

  async loadBody(today: string): Promise<BodyDetails> {
    const [settings, weights] = await Promise.all([
      this.http.get("/performance/settings"),
      this.http.get("/nutrition/body_weights", { params: { days: 365, end_date: today } }),
    ]);
    const body = bodySchema.parse(settings.data);
    const logs = z.array(weightLogSchema).parse(weights.data);
    return { ...body, weight_kg: currentWeight(logs, today) };
  }

  async save(input: PersonalInformationSave, today: string) {
    const { data } = await this.http.patch("/account", {
      account: { name: input.name, email: input.email },
    });
    const user = userDtoSchema.parse(data);
    await this.http.patch("/performance/settings", {
      settings: { sex: input.sex, age_years: input.age_years, height_cm: input.height_cm },
    });
    if (input.weight_kg != null) {
      await this.http.put(`/nutrition/body_weights/${today}`, {
        body_weight: { weight_kg: input.weight_kg },
      });
    }
    if (input.password) {
      await this.http.patch("/password", { password: input.password });
    }
    return { emailVerified: user.email_verified, signedOut: input.password != null };
  }
}
