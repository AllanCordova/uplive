import type {
  ChangePasswordInput,
  ResetPasswordInput,
  SignInInput,
  SignUpInput,
  User,
} from "./user";

export interface AuthGateway {
  me(): Promise<User>;
  signUp(input: SignUpInput): Promise<User>;
  signIn(input: SignInInput): Promise<User>;
  redeemAccessLink(token: string): Promise<User>;
  signOut(): Promise<void>;
  verifyEmail(token: string): Promise<User>;
  resendVerification(): Promise<User>;
  requestPasswordReset(email: string): Promise<string>;
  resetPassword(input: ResetPasswordInput): Promise<User>;
  changePassword(input: ChangePasswordInput): Promise<User>;
  deleteAccount(): Promise<void>;
}
