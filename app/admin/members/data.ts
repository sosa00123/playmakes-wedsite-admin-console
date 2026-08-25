import { env } from "cloudflare:workers";

export type Member = {
  id: string; email: string; name: string | null; phone: string | null;
  subscribed_at: string; notification_status: string; notification_error: string | null;
  confirmation_status: string; confirmation_error: string | null;
};

export type MemberFilters = {
  q: string; from: string; to: string; status: string; sort: "asc" | "desc"; page: number;
};

export const PAGE_SIZE = 25;

export function parseFilters(input: Record<string, string | string[] | undefined>): MemberFilters {
  const value = (key: string) => typeof input[key] === "string" ? input[key] as string : "";
  const page = Number.parseInt(value("page"), 10);
  return {
    q: value("q").trim().slice(0, 100), from: value("from"), to: value("to"),
    status: ["pending", "sent", "failed"].includes(value("status")) ? value("status") : "",
    sort: value("sort") === "asc" ? "asc" : "desc",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

function where(filters: MemberFilters) {
  const clauses: string[] = [];
  const bindings: string[] = [];
  if (filters.q) {
    clauses.push("(LOWER(COALESCE(name, '')) LIKE ? OR LOWER(email) LIKE ? OR COALESCE(phone, '') LIKE ?)");
    const query = `%${filters.q.toLowerCase()}%`;
    bindings.push(query, query, `%${filters.q}%`);
  }
  if (filters.from) { clauses.push("subscribed_at >= ?"); bindings.push(`${filters.from}T00:00:00.000Z`); }
  if (filters.to) { clauses.push("subscribed_at <= ?"); bindings.push(`${filters.to}T23:59:59.999Z`); }
  if (filters.status) { clauses.push("confirmation_status = ?"); bindings.push(filters.status); }
  return { sql: clauses.length ? ` WHERE ${clauses.join(" AND ")}` : "", bindings };
}

export async function getDashboard(filters: MemberFilters) {
  const filtered = where(filters);
  const offset = (filters.page - 1) * PAGE_SIZE;
  const [summary, count, members] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS total,
      SUM(CASE WHEN subscribed_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END) AS last7,
      SUM(CASE WHEN subscribed_at >= datetime('now', '-30 days') THEN 1 ELSE 0 END) AS last30,
      MAX(subscribed_at) AS latest,
      COUNT(*) - (SELECT COUNT(*) FROM newsletter_unsubscribes) AS active
      FROM newsletter_subscribers`).first<{ total: number; last7: number; last30: number; latest: string | null; active: number }>(),
    env.DB.prepare(`SELECT COUNT(*) AS total FROM newsletter_subscribers${filtered.sql}`).bind(...filtered.bindings).first<{ total: number }>(),
    env.DB.prepare(`SELECT id, email, name, phone, subscribed_at, notification_status, notification_error, confirmation_status, confirmation_error
      FROM newsletter_subscribers${filtered.sql} ORDER BY subscribed_at ${filters.sort === "asc" ? "ASC" : "DESC"} LIMIT ? OFFSET ?`)
      .bind(...filtered.bindings, PAGE_SIZE, offset).all<Member>(),
  ]);
  return {
    summary: { total: summary?.total ?? 0, active: summary?.active ?? 0, last7: summary?.last7 ?? 0, last30: summary?.last30 ?? 0, latest: summary?.latest ?? null },
    filteredTotal: count?.total ?? 0,
    members: members.results,
  };
}

export async function getMember(id: string) {
  return env.DB.prepare(`SELECT id, email, name, phone, subscribed_at, notification_status, notification_error, confirmation_status, confirmation_error
    FROM newsletter_subscribers WHERE id = ?`).bind(id).first<Member>();
}

export async function getMembersForExport(filters: MemberFilters) {
  const filtered = where(filters);
  return env.DB.prepare(`SELECT id, email, name, phone, subscribed_at, notification_status, confirmation_status
    FROM newsletter_subscribers${filtered.sql} ORDER BY subscribed_at ${filters.sort === "asc" ? "ASC" : "DESC"}`)
    .bind(...filtered.bindings).all<Omit<Member, "notification_error" | "confirmation_error">>();
}
