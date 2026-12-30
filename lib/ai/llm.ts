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

function isGemini(): boolean {
  return (process.env.LLM_BASE_URL ?? "").includes("generativelanguage.googleapis.com") || process.env.STT_PROVIDER === "gemini";
}

function extractJson(text: string): unknown {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("LLM returned no JSON object");
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function chat(c: ReturnType<typeof llmConfig>, system: string, user: string, jsonMode: boolean) {
  return fetch(`${c.base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${c.key}` },
    body: JSON.stringify({
      model: c.model,
      temperature: 0.2,
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
}

// Tries JSON mode first. If the provider rejects it (HTTP 400), retries with a plain instruction and parses the JSON from the text.
export async function completeJson<T>(system: string, user: string, schema: z.ZodType<T>): Promise<T> {
  const c = llmConfig();
  let res = await chat(c, system, user, true);
  if (res.status === 400) {
    res = await chat(c, system, `${user}\n\nRespond with a single JSON object only, no commentary.`, false);
  }
  if (!res.ok) throw new Error(`LLM request failed (${res.status})`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("LLM returned no content");
  return schema.parse(extractJson(text));
}

function collectText(node: unknown, out: string[]) {
  if (Array.isArray(node)) {
    node.forEach((n) => collectText(n, out));
    return;
  }
  if (node && typeof node === "object") {
    const o = node as Record<string, unknown>;
    if (typeof o.text === "string") out.push(o.text);
    Object.values(o).forEach((v) => collectText(v, out));
  }
}

// Gemini transcription via the Interactions API with inline base64 audio (requests must stay under 20 MB).
async function transcribeGemini(file: File, key: string): Promise<string> {
  const mime = (file.type || "audio/webm").split(";")[0];
  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      model: process.env.STT_MODEL || "gemini-transcribe-1",
      input: [{ type: "audio", data, mime_type: mime }],
    }),
  });
  if (!res.ok) throw new Error(`Gemini transcription failed (${res.status})`);
  const body = (await res.json()) as Record<string, unknown>;
  if (typeof body.output_text === "string") return body.output_text.trim();
  const parts: string[] = [];
  collectText(body.outputs ?? body.output ?? body, parts);
  return parts.join(" ").trim();
}

export async function transcribe(file: File): Promise<string> {
  const key = process.env.SPEECH_TO_TEXT_API_KEY || process.env.LLM_API_KEY;
  if (!key) throw new LlmUnavailableError();
  if (isGemini()) return transcribeGemini(file, key);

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
