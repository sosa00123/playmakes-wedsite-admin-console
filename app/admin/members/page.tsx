import Link from "next/link";
import { requireAdmin } from "../admin-auth";
import { chatGPTSignOutPath } from "../../chatgpt-auth";
import { getDashboard, parseFilters, PAGE_SIZE } from "./data";
import BroadcastComposer from "./BroadcastComposer";
import "./admin.css";
import "./broadcast.css";
import "./mic.css";

export const dynamic = "force-dynamic";

function date(value: string | null) {
  return value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
}
function params(filters: ReturnType<typeof parseFilters>, page: number) {
  const p = new URLSearchParams();
  if (filters.q) p.set("q", filters.q); if (filters.from) p.set("from", filters.from); if (filters.to) p.set("to", filters.to);
  if (filters.status) p.set("status", filters.status); if (filters.sort !== "desc") p.set("sort", filters.sort); if (page > 1) p.set("page", String(page));
  return `?${p.toString()}`;
}

export default async function MembersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const admin = await requireAdmin("/admin/members");
  const filters = parseFilters(await searchParams);
  const data = await getDashboard(filters);
  const pages = Math.max(1, Math.ceil(data.filteredTotal / PAGE_SIZE));
  return <main className="adminShell">
    <header className="adminHeader"><Link className="adminLogo" href="/">PLAY<span>MAKERS</span></Link><div><span>{admin.email}</span><Link href={chatGPTSignOutPath("/")}>Sign out</Link></div></header>
    <section className="adminIntro"><p className="adminKicker">ADMIN / MEMBER OPERATIONS</p><h1>Team<br/><i>roster.</i></h1><p>Private signup records from the Playmakers website.</p></section>
    <section className="summaryGrid" aria-label="Member summary">
      <article><span>Total members</span><strong>{data.summary.total}</strong></article><article><span>New / 7 days</span><strong>{data.summary.last7}</strong></article><article><span>New / 30 days</span><strong>{data.summary.last30}</strong></article><article><span>Most recent</span><strong className="summaryDate">{date(data.summary.latest)}</strong></article>
    </section>
    <BroadcastComposer recipientCount={data.summary.active}/>
    <section className="rosterPanel">
      <div className="panelHeading"><div><p className="adminKicker">ROSTER DIRECTORY</p><h2>{data.filteredTotal} member{data.filteredTotal === 1 ? "" : "s"}</h2></div><Link className="exportButton" href={`/admin/members/export${params(filters, 1)}`}>Export filtered CSV</Link></div>
      <form className="filters"><label className="searchField"><span>Search</span><input name="q" defaultValue={filters.q} placeholder="Name, email, or phone"/></label><label><span>From</span><input name="from" type="date" defaultValue={filters.from}/></label><label><span>To</span><input name="to" type="date" defaultValue={filters.to}/></label><label><span>Confirmation</span><select name="status" defaultValue={filters.status}><option value="">All</option><option value="sent">Sent</option><option value="pending">Pending</option><option value="failed">Failed</option></select></label><label><span>Signup order</span><select name="sort" defaultValue={filters.sort}><option value="desc">Newest first</option><option value="asc">Oldest first</option></select></label><button type="submit">Apply</button><Link href="/admin/members">Clear</Link></form>
      <div className="tableWrap"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Signup date</th><th>Confirmation</th><th><span className="srOnly">View</span></th></tr></thead><tbody>{data.members.map(member => <tr key={member.id}><td>{member.name || "—"}</td><td><a href={`mailto:${member.email}`}>{member.email}</a></td><td>{member.phone ? <a href={`tel:${member.phone}`}>{member.phone}</a> : "—"}</td><td>{date(member.subscribed_at)}</td><td><span className={`status status-${member.confirmation_status}`}>{member.confirmation_status}</span></td><td><Link className="viewLink" href={`/admin/members/${encodeURIComponent(member.id)}`}>View →</Link></td></tr>)}</tbody></table>{data.members.length === 0 && <div className="emptyState">No members match these filters.</div>}</div>
      <nav className="pagination" aria-label="Pagination"><span>Page {Math.min(filters.page, pages)} of {pages}</span><div>{filters.page > 1 && <Link href={params(filters, filters.page - 1)}>← Previous</Link>}{filters.page < pages && <Link href={params(filters, filters.page + 1)}>Next →</Link>}</div></nav>
    </section>
  </main>;
}
