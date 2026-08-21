import Link from "next/link";
import { getChatGPTUser, chatGPTSignInPath, chatGPTSignOutPath } from "../../chatgpt-auth";
import "../members/admin.css";

export const dynamic = "force-dynamic";

export default async function ForbiddenPage() {
  const user = await getChatGPTUser();
  return (
    <main className="adminGate">
      <p className="adminKicker">PLAYMAKERS / ADMIN</p>
      <h1>Restricted<br/><i>roster.</i></h1>
      <p>{user ? `${user.email} is signed in, but is not authorized to view member records.` : "Sign in with an authorized administrator account to continue."}</p>
      <div className="gateActions">
        <Link className="primaryButton" href={user ? chatGPTSignOutPath("/admin/members") : chatGPTSignInPath("/admin/members")}>{user ? "Use another account" : "Sign in"}</Link>
        <Link href="/">Return to Playmakers</Link>
      </div>
    </main>
  );
}
