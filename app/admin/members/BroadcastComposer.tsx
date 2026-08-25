"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Result = { sent?: number; failed?: number; error?: string };
type SpeechResultEvent = Event & { resultIndex: number; results: { length: number; [index: number]: { isFinal: boolean; 0: { transcript: string } } } };
type SpeechRecognitionInstance = EventTarget & { continuous: boolean; interimResults: boolean; lang: string; start(): void; stop(): void; abort(): void; onresult: ((event: SpeechResultEvent) => void) | null; onend: (() => void) | null; onerror: ((event: Event & { error?: string }) => void) | null };
type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export default function BroadcastComposer({ recipientCount }: { recipientCount: number }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  function toggleVoiceTyping() {
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const browserWindow = window as typeof window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor };
    const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;
    if (!Recognition) { setVoiceError("Voice typing is not supported in this browser. Try Chrome or Edge."); return; }
    const recognition = new Recognition();
    recognition.continuous = true; recognition.interimResults = true; recognition.lang = "en-US";
    recognition.onresult = (event) => {
      let spoken = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) if (event.results[index].isFinal) spoken += event.results[index][0].transcript;
      if (spoken.trim()) setMessage((current) => `${current}${current && !current.endsWith(" ") ? " " : ""}${spoken.trim()}`);
    };
    recognition.onerror = (event) => { setListening(false); setVoiceError(event.error === "not-allowed" ? "Microphone access was blocked. Allow microphone access and try again." : "Voice typing stopped. Please try again."); };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition; setVoiceError("");
    try { recognition.start(); setListening(true); } catch { setVoiceError("Voice typing could not start. Please try again."); }
  }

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
      <label><span>Message</span><div className="messageEditor"><textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={10000} required rows={8} placeholder="Write or speak one message for everyone on the roster…"/><button className={`micButton${listening ? " isListening" : ""}`} type="button" onClick={toggleVoiceTyping} aria-pressed={listening} aria-label={listening ? "Stop voice typing" : "Start voice typing"}><span aria-hidden="true">●</span>{listening ? "Stop listening" : "Voice type"}</button></div></label>
      {(listening || voiceError) && <p className={`voiceStatus${voiceError ? " voiceError" : ""}`} role="status">{voiceError || "Listening… Speak in English. Your words will appear in the message."}</p>}
      <div className="broadcastActions"><p>Each member receives a private email with an unsubscribe link.</p><button type="submit" disabled={sending || recipientCount === 0}>{sending ? "Sending…" : `Review & send to ${recipientCount}`}</button></div>
      {result?.error && <p className="broadcastResult broadcastError" role="alert">{result.error}</p>}
      {typeof result?.sent === "number" && <p className="broadcastResult" role="status">Sent to {result.sent} member{result.sent === 1 ? "" : "s"}{result.failed ? `; ${result.failed} could not be queued.` : "."}</p>}
    </form>
  </section>;
}
