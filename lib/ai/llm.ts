import { z } from "zod";

export class LlmUnavailableError extends Error {
  constructor() {
    super("The AI service is not configured. Set LLM_API_KEY to enable the planner.");
  }
}

function llmConfig() {
  const key = process.env.LLM_API_KEY;
  if (!key) throw new LlmUnavailableError();
  return {
    key,
    base: process.env.LLM_BASE_URL || "https://api.openai.com/v1",
    model: process.env.LLM_MODEL || "gpt-4o-mini",
  };
}

export async function completeJson<T>(system: string, user: string, schema: z.ZodType<T>): Promise<T> {
  const c = llmConfig();
  const res = await fetch(`${c.base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${c.key}` },
    body: JSON.stringify({
      model: c.model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error(`LLM request failed (${res.status})`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("LLM returned no content");
  return schema.parse(JSON.parse(text));
}

export async function transcribe(file: File): Promise<string> {
  const key = process.env.SPEECH_TO_TEXT_API_KEY || process.env.LLM_API_KEY;
  if (!key) throw new LlmUnavailableError();
  const base = process.env.STT_BASE_URL || process.env.LLM_BASE_URL || "https://api.openai.com/v1";
  const fd = new FormData();
  fd.append("file", file);
  fd.append("model", process.env.STT_MODEL || "whisper-1");
  const res = await fetch(`${base}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: fd,
  });
  if (!res.ok) throw new Error(`Transcription failed (${res.status})`);
  const data = await res.json();
  return String(data?.text ?? "").trim();
}
