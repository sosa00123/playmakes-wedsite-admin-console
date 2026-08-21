import { getChatGPTUser, chatGPTSignInPath, type ChatGPTUser } from "../chatgpt-auth";
import { redirect } from "next/navigation";

function configuredAdmins(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAdminEmail(email: string): boolean {
  return configuredAdmins().has(email.trim().toLowerCase());
}

export async function requireAdmin(returnTo: string): Promise<ChatGPTUser> {
  const user = await getChatGPTUser();
  if (!user) redirect(chatGPTSignInPath(returnTo));
  if (!isAdminEmail(user.email)) redirect("/admin/forbidden");
  return user;
}
