import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { rateLimit } from "@/lib/rateLimit";
import { transcribe, LlmUnavailableError } from "@/lib/ai/llm";

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  if (!rateLimit(`voice:${session.user.id}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many recordings. Please wait a moment." }, { status: 429 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("audio");
  if (!(file instanceof File)) return NextResponse.json({ error: "No audio provided." }, { status: 400 });
  if (file.size === 0 || file.size > MAX_BYTES) return NextResponse.json({ error: "Audio must be under 10 MB." }, { status: 400 });
  if (!/^(audio|video)\//.test(file.type)) return NextResponse.json({ error: "Unsupported file type." }, { status: 415 });

  try {
    const transcript = await transcribe(file);
    if (!transcript) return NextResponse.json({ error: "Could not hear any speech." }, { status: 422 });
    return NextResponse.json({ transcript });
  } catch (e) {
    if (e instanceof LlmUnavailableError) return NextResponse.json({ error: e.message }, { status: 503 });
    return NextResponse.json({ error: "Transcription failed. Please try again or type instead." }, { status: 502 });
  }
}
