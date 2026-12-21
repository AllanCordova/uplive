import { redirect } from "react-router";
import { isTeacher } from "./domain/user";
import { requireVerifiedUser } from "./require-verified-user";

export async function requireTeacher() {
  const user = await requireVerifiedUser();
  if (!isTeacher(user)) throw redirect("/");
  return user;
}
