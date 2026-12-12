import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type AdminUser = { email: string };
export const ADMIN_SESSION_COOKIE = "pm_admin_session";
const SESSION_TTL_SECONDS = 8 * 60 * 60;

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

function sessionSecret() { return (process.env.ADMIN_SESSION_SECRET ?? "").trim(); }
function configuredPassword() { return process.env.ADMIN_PASSWORD ?? ""; }
function bytesToBase64Url(bytes: Uint8Array) { let binary = ""; for (const byte of bytes) binary += String.fromCharCode(byte); return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, ""); }
function base64UrlToBytes(value: string) { const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4); return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0)); }
function timingSafeEqual(left: Uint8Array, right: Uint8Array) { if (left.length !== right.length) return false; let difference = 0; for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index]; return difference === 0; }
async function hmac(value: string, secret: string) { const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value))); }

export async function verifyAdminPassword(value: string) {
  const password = configuredPassword();
  if (!password || !value) return false;
  const [expected, received] = await Promise.all([crypto.subtle.digest("SHA-256", new TextEncoder().encode(password)), crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))]);
  return timingSafeEqual(new Uint8Array(expected), new Uint8Array(received));
}

export async function createAdminSession(email: string) {
  const secret = sessionSecret();
  if (!secret) throw new Error("Administrator session secret is not configured.");
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ email: email.toLowerCase(), exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS })));
  return `${payload}.${bytesToBase64Url(await hmac(payload, secret))}`;
}

export async function adminFromSession(token?: string): Promise<AdminUser | null> {
  const secret = sessionSecret();
  if (!token || !secret) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || token.split(".").length !== 2) return null;
  try {
    if (!timingSafeEqual(base64UrlToBytes(signature), await hmac(payload, secret))) return null;
    const parsed = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as { email?: unknown; exp?: unknown };
    if (typeof parsed.email !== "string" || typeof parsed.exp !== "number" || parsed.exp <= Math.floor(Date.now() / 1000) || !isAdminEmail(parsed.email)) return null;
    return { email: parsed.email.toLowerCase() };
  } catch { return null; }
}

export async function currentAdmin() { return adminFromSession((await cookies()).get(ADMIN_SESSION_COOKIE)?.value); }
export async function requireAdmin(returnTo: string): Promise<AdminUser> { const admin = await currentAdmin(); if (!admin) redirect(`/admin/login?return_to=${encodeURIComponent(safeReturnPath(returnTo))}`); return admin; }
export async function requireAdminRequest(request: Request): Promise<AdminUser | null> { const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`)); return adminFromSession(cookie?.slice(ADMIN_SESSION_COOKIE.length + 1)); }
export function safeReturnPath(value: string) { return value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/admin/login") ? value : "/admin/members"; }
export const adminSessionCookie = { httpOnly: true, sameSite: "strict" as const, secure: true, path: "/", maxAge: SESSION_TTL_SECONDS };
