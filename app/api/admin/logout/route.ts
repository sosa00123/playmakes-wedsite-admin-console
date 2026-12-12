import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, adminSessionCookie, requireAdminRequest } from "../../../admin/admin-auth";

export async function POST(request: Request) {
  const admin = await requireAdminRequest(request);
  if (!admin) return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.cookies.set(ADMIN_SESSION_COOKIE, "", { ...adminSessionCookie, maxAge: 0 });
  return response;
}
