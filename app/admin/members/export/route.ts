import { getChatGPTUser } from "../../../chatgpt-auth";
import { isAdminEmail } from "../../admin-auth";
import { getMembersForExport, parseFilters } from "../data";

export const dynamic = "force-dynamic";
const csv = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;

export async function GET(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Authentication required" }, { status: 401 });
  if (!isAdminEmail(user.email)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url); const raw: Record<string, string> = {}; url.searchParams.forEach((value, key) => { raw[key] = value; });
  const rows = (await getMembersForExport(parseFilters(raw))).results;
  const body = [["Record ID", "Name", "Email", "Phone", "Signup date", "Admin notification", "Member confirmation"].map(csv).join(","), ...rows.map(row => [row.id, row.name, row.email, row.phone, row.subscribed_at, row.notification_status, row.confirmation_status].map(csv).join(","))].join("\r\n");
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="playmakers-members-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
