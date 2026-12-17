import { api } from "../lib/api-client";
import type { PersonalInformationGateway } from "./domain/personal-information-gateway";
import { HttpPersonalInformationGateway } from "./infrastructure/http-personal-information-gateway";

export function createPersonalInformationGateway(
  gateway: PersonalInformationGateway = new HttpPersonalInformationGateway(api),
): PersonalInformationGateway {
  return gateway;
}

export const personalInformationGateway = createPersonalInformationGateway();
