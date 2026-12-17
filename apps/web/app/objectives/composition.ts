import { api } from "../lib/api-client";
import type { ObjectiveGateway } from "./domain/objective-gateway";
import { HttpObjectiveGateway } from "./infrastructure/http-objective-gateway";

export const objectiveGateway: ObjectiveGateway = new HttpObjectiveGateway(api);
