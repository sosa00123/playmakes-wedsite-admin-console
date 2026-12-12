import Link from "next/link";
import "../members/admin.css";

export const dynamic = "force-dynamic";

export default async function AdminLogin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const returnTo = typeof query.return_to === "string" && query.return_to.startsWith("/") && !query.return_to.startsWith("//") ? query.return_to : "/admin/members";
  return <main className="adminGate">
    <p className="adminKicker">PLAYMAKERS / ADMIN</p>
    <h1>Private<br/><i>access.</i></h1>
    <p>Sign in with your administrator email and password.</p>
    <form action="/api/admin/login" method="post" className="broadcastForm">
      <input type="hidden" name="return_to" value={returnTo}/>
      <label><span>Email</span><input name="email" type="email" autoComplete="username" required/></label>
      <label><span>Password</span><input name="password" type="password" autoComplete="current-password" required/></label>
      {query.error === "invalid" && <p className="broadcastResult broadcastError" role="alert">Email or password is incorrect.</p>}
      <button type="submit">Sign in</button>
    </form>
    <Link href="/">Return to Playmakers</Link>
  </main>;
}
