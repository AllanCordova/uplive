import type { BodyDetails, PersonalInformationSave, SavePersonalInformationResult } from "./personal-information";

export interface PersonalInformationGateway {
  loadBody(today: string): Promise<BodyDetails>;
  save(input: PersonalInformationSave, today: string): Promise<SavePersonalInformationResult>;
}
