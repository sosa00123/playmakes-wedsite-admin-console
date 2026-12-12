import { NextResponse } from "next/server";
import { adminSessionCookie, createAdminSession, isAdminEmail, safeReturnPath, verifyAdminPassword } from "../../../admin/admin-auth";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const form = await request.formData();
  const email = typeof form.get("email") === "string" ? String(form.get("email")).trim().toLowerCase() : "";
  const password = typeof form.get("password") === "string" ? String(form.get("password")) : "";
  const returnTo = safeReturnPath(typeof form.get("return_to") === "string" ? String(form.get("return_to")) : "/admin/members");
  if (!isAdminEmail(email) || !(await verifyAdminPassword(password))) return NextResponse.redirect(new URL(`/admin/login?error=invalid&return_to=${encodeURIComponent(returnTo)}`, request.url), 303);
  const response = NextResponse.redirect(new URL(returnTo, request.url), 303);
  response.cookies.set("pm_admin_session", await createAdminSession(email), adminSessionCookie);
  return response;
}
