import { redirect } from "react-router";
import { authGateway } from "./composition";

export async function requireVerifiedUser() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    return user;
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}
