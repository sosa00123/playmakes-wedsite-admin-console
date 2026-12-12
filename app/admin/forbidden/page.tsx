import Link from "next/link";
import "../members/admin.css";

export const dynamic = "force-dynamic";

export default async function ForbiddenPage() {
  return (
    <main className="adminGate">
      <p className="adminKicker">PLAYMAKERS / ADMIN</p>
      <h1>Restricted<br/><i>roster.</i></h1>
      <p>Sign in with an authorized administrator account to continue.</p>
      <div className="gateActions">
        <Link className="primaryButton" href="/admin/login">Sign in</Link>
        <Link href="/">Return to Playmakers</Link>
      </div>
    </main>
  );
}
