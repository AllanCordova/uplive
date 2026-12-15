import { api } from "../lib/api-client";
import type { AuthGateway } from "./domain/auth-gateway";
import { HttpAuthGateway } from "./infrastructure/http-auth-gateway";

export function createAuthGateway(
  gateway: AuthGateway = new HttpAuthGateway(api),
): AuthGateway {
  return gateway;
}

export const authGateway = createAuthGateway();
