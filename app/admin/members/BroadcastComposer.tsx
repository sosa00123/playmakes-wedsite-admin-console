"use client";

import { FormEvent, useState } from "react";

type Result = { sent?: number; failed?: number; error?: string };

export default function BroadcastComposer({ recipientCount }: { recipientCount: number }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setResult(null);
    if (!window.confirm(`Send this email to ${recipientCount} subscribed member${recipientCount === 1 ? "" : "s"}?`)) return;
    setSending(true);
    try {
      const response = await fetch("/api/admin/broadcast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject, message, requestId: crypto.randomUUID() }) });
      const body = await response.json() as Result;
      if (!response.ok) throw new Error(body.error || "The broadcast could not be sent.");
      setResult(body); if (!body.failed) { setSubject(""); setMessage(""); }
    } catch (error) { setResult({ error: error instanceof Error ? error.message : "The broadcast could not be sent." }); }
    finally { setSending(false); }
  }

  return <section className="broadcastPanel" aria-labelledby="broadcast-title">
    <div className="broadcastIntro"><div><p className="adminKicker">TEAM BROADCAST</p><h2 id="broadcast-title">Message the roster.</h2></div><strong><span>{recipientCount}</span> active recipient{recipientCount === 1 ? "" : "s"}</strong></div>
    <form className="broadcastForm" onSubmit={submit}>
      <label><span>Subject</span><input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={150} required placeholder="New drop, team update, or announcement"/></label>
      <label><span>Message</span><textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={10000} required rows={8} placeholder="Write one message for everyone on the roster…"/></label>
      <div className="broadcastActions"><p>Each member receives a private email with an unsubscribe link.</p><button type="submit" disabled={sending || recipientCount === 0}>{sending ? "Sending…" : `Review & send to ${recipientCount}`}</button></div>
      {result?.error && <p className="broadcastResult broadcastError" role="alert">{result.error}</p>}
      {typeof result?.sent === "number" && <p className="broadcastResult" role="status">Sent to {result.sent} member{result.sent === 1 ? "" : "s"}{result.failed ? `; ${result.failed} could not be queued.` : "."}</p>}
    </form>
  </section>;
}
