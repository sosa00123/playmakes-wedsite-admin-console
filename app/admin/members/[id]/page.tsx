import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../admin-auth";
import { getMember } from "../data";
import CopyButton from "../CopyButton";
import "../admin.css";

export const dynamic = "force-dynamic";

function date(value: string) { return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeStyle: "short" }).format(new Date(value)); }
function Row({ label, value, privateValue }: { label: string; value: string | null; privateValue?: "email" | "phone" }) {
  return <div className="detailRow"><dt>{label}</dt><dd><span>{value || "Not provided"}</span>{value && privateValue && <CopyButton value={value} label={privateValue}/>}</dd></div>;
}
export default async function MemberDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; await requireAdmin(`/admin/members/${encodeURIComponent(id)}`);
  const member = await getMember(id); if (!member) notFound();
  return <main className="adminShell detailShell"><header className="adminHeader"><Link className="adminLogo" href="/">PLAY<span>MAKERS</span></Link><Link href="/admin/members">← Back to roster</Link></header><section className="detailIntro"><p className="adminKicker">MEMBER PROFILE</p><h1>{member.name || "Unnamed member"}</h1><span className={`status status-${member.confirmation_status}`}>{member.confirmation_status}</span></section><dl className="detailCard"><Row label="Full name" value={member.name}/><Row label="Email address" value={member.email} privateValue="email"/><Row label="Phone number" value={member.phone} privateValue="phone"/><Row label="Signup date" value={date(member.subscribed_at)}/><Row label="Admin notification" value={member.notification_status}/><Row label="Member confirmation" value={member.confirmation_status}/>{member.notification_error && <Row label="Notification error" value={member.notification_error}/>} {member.confirmation_error && <Row label="Confirmation error" value={member.confirmation_error}/>}<Row label="Record ID" value={member.id}/></dl></main>;
}
