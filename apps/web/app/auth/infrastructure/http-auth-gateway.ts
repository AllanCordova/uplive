import type { AxiosInstance } from "axios";
import type { AuthGateway } from "../domain/auth-gateway";
import type {
  ChangePasswordInput,
  ResetPasswordInput,
  SignInInput,
  SignUpInput,
  User,
} from "../domain/user";
import { userDtoSchema } from "./user-dto-schema";

export class HttpAuthGateway implements AuthGateway {
  constructor(private readonly http: AxiosInstance) {}

  async me(): Promise<User> {
    const { data } = await this.http.get("/me");
    return userDtoSchema.parse(data);
  }

  async signUp(input: SignUpInput): Promise<User> {
    const { data } = await this.http.post("/sign_up", { user: input });
    return userDtoSchema.parse(data);
  }

  async signIn(input: SignInInput): Promise<User> {
    const { data } = await this.http.post("/sign_in", { session: input });
    return userDtoSchema.parse(data);
  }

  async redeemAccessLink(token: string): Promise<User> {
    const { data } = await this.http.post("/access_links/redeem", { token });
    return userDtoSchema.parse(data);
  }

  async signOut(): Promise<void> {
    await this.http.delete("/sign_out");
  }

  async verifyEmail(token: string): Promise<User> {
    const { data } = await this.http.post("/email_verification", { token });
    return userDtoSchema.parse(data);
  }

  async resendVerification(): Promise<User> {
    const { data } = await this.http.post("/email_verification/resend");
    return userDtoSchema.parse(data);
  }

  async requestPasswordReset(email: string): Promise<string> {
    const { data } = await this.http.post("/password_reset", { email });
    return zMessage(data);
  }

  async resetPassword(input: ResetPasswordInput): Promise<User> {
    const { data } = await this.http.patch("/password_reset", input);
    return userDtoSchema.parse(data);
  }

  async changePassword(input: ChangePasswordInput): Promise<User> {
    const { data } = await this.http.patch("/password", { password: input });
    return userDtoSchema.parse(data);
  }

  async deleteAccount(): Promise<void> {
    await this.http.delete("/account");
  }
}

function zMessage(data: unknown): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }
  throw new Error("Unexpected password reset response");
}
