export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const success = params.success === "1";
  const id = typeof params.id === "string" ? params.id : "";
  const token = typeof params.token === "string" ? params.token : "";
  return <main style={{ minHeight: "100vh", background: "#eeeade", color: "#151515", display: "grid", placeItems: "center", padding: 24 }}>
    <section style={{ width: "min(560px, 100%)", background: "white", borderTop: "8px solid #114dff", padding: "42px 32px" }}>
      <p style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2 }}>PLAYMAKERS</p>
      <h1 style={{ fontSize: 44, letterSpacing: -2, margin: "22px 0 16px" }}>{success ? "You're unsubscribed." : "Leave the email roster?"}</h1>
      <p style={{ lineHeight: 1.6 }}>{success ? "You will no longer receive team broadcast emails." : "You can stop Playmakers team announcements at any time."}</p>
      {!success && id && token && <form action="/api/unsubscribe" method="post" style={{ marginTop: 28 }}><input type="hidden" name="id" value={id}/><input type="hidden" name="token" value={token}/><button style={{ border: 0, background: "#151515", color: "white", padding: "15px 20px", fontWeight: 900, cursor: "pointer" }}>Confirm unsubscribe</button></form>}
    </section>
  </main>;
}
