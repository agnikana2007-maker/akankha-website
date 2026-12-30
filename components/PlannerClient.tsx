"use client";
import { useRef, useState } from "react";

type Festival = {
  id: string;
  name: string;
  state: string;
  startDate: string;
  endDate: string;
  certainty: "CONFIRMED" | "ESTIMATED";
  access: "PUBLIC" | "INVITATION_ONLY" | "PERMISSION_REQUIRED";
};
type Msg = { role: "user" | "assistant"; text: string };

export default function PlannerClient() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", text: "Tell me about your trip: dates or duration, who is travelling, your budget and what you want to experience. You can type or record your voice." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [recording, setRecording] = useState(false);
  const convoId = useRef<string | undefined>(undefined);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setBusy(true);
    setError("");
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    const res = await fetch("/api/planner/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, conversationId: convoId.current }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Something went wrong.");
    convoId.current = data.conversationId;
    setFestivals(data.festivals ?? []);
    setMsgs((m) => [...m, { role: "assistant", text: data.reply }]);
  }

  async function toggleRecord() {
    setError("");
    if (recording) {
      recorder.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => chunks.current.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const blob = new Blob(chunks.current, { type: mr.mimeType || "audio/webm" });
        const fd = new FormData();
        fd.append("audio", new File([blob], "voice.webm", { type: blob.type }));
        setBusy(true);
        const res = await fetch("/api/planner/voice", { method: "POST", body: fd });
        const data = await res.json();
        setBusy(false);
        if (res.ok) setInput(data.transcript);
        else setError(data.error ?? "Transcription failed.");
      };
      mr.start();
      recorder.current = mr;
      setRecording(true);
    } catch {
      setError("Microphone access was denied or is unavailable.");
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl">AI Trip Planner</h1>
      <div className="mt-6 space-y-3 rounded-lg bg-white p-4 shadow-sm" aria-live="polite">
        {msgs.map((m, i) => (
          <p key={i} className={m.role === "user" ? "text-right" : ""}>
            <span className={`inline-block rounded px-3 py-2 text-sm ${m.role === "user" ? "bg-forest-800 text-sand-50" : "bg-sand-100"}`}>{m.text}</span>
          </p>
        ))}
      </div>
      {festivals.length > 0 && (
        <ul className="mt-4 space-y-2">
          {festivals.map((f) => (
            <li key={f.id} className="rounded border bg-white p-3 text-sm">
              <strong>{f.name}</strong>, {f.state}, {f.startDate} to {f.endDate}
              <span className="ml-2 rounded bg-sand-100 px-2 py-0.5">{f.certainty === "CONFIRMED" ? "Confirmed date" : "Estimated date"}</span>
              <span className="ml-2 rounded bg-sand-100 px-2 py-0.5">{f.access === "PUBLIC" ? "Public event" : f.access === "INVITATION_ONLY" ? "Invitation only" : "Permission required"}</span>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-maroon-600">{error}</p>}
      <div className="mt-4 flex gap-2">
        <label className="sr-only" htmlFor="planner-input">Your message</label>
        <textarea id="planner-input" value={input} onChange={(e) => setInput(e.target.value)} rows={2} maxLength={2000} className="flex-1 rounded border p-2" placeholder="I want to visit India for 12 days in October..." />
        <button type="button" onClick={toggleRecord} disabled={busy} className="rounded border border-forest-800 px-3">{recording ? "Stop" : "Record"}</button>
        <button type="button" onClick={send} disabled={busy || !input.trim()} className="rounded bg-forest-800 px-4 text-sand-50">{busy ? "..." : "Send"}</button>
      </div>
      <p className="mt-2 text-xs">Voice is transcribed first so you can review the text before sending.</p>
    </div>
  );
}
