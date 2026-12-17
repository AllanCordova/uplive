import type { AxiosInstance } from "axios";
import type { ObjectiveGateway } from "../domain/objective-gateway";
import { parseApplyResult, parseObjectiveProfile } from "./objective-dto-schema";

export class HttpObjectiveGateway implements ObjectiveGateway {
  constructor(private readonly http: AxiosInstance) {}

  async show() {
    const { data } = await this.http.get("/objectives");
    return parseObjectiveProfile(data);
  }

  async save(draft: Parameters<ObjectiveGateway["save"]>[0]) {
    const { data } = await this.http.patch("/objectives", draft);
    return parseObjectiveProfile(data);
  }

  async apply(input: Parameters<ObjectiveGateway["apply"]>[0]) {
    const { data } = await this.http.post("/objectives/apply", { answers: input.answers }, {
      params: { today: input.today },
    });
    return parseApplyResult(data);
  }
}
