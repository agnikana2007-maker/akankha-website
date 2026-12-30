import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { rateLimit } from "@/lib/rateLimit";
import { handleMessage } from "@/lib/ai/orchestrator";
import { LlmUnavailableError } from "@/lib/ai/llm";
import { logAction } from "@/lib/ai/log";

const schema = z.object({
  conversationId: z.string().min(1).max(64).optional(),
  message: z.string().trim().min(1).max(2000),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  if (!rateLimit(`planner:${session.user.id}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many messages. Please wait a moment." }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid message." }, { status: 400 });

  try {
    const result = await handleMessage({ userId: session.user.id, ...parsed.data });
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof LlmUnavailableError) return NextResponse.json({ error: e.message }, { status: 503 });
    await logAction({ userId: session.user.id, agent: "orchestrator", action: "handle_message", error: String(e) });
    return NextResponse.json({ error: "The planner hit a problem. Please try again." }, { status: 500 });
  }
}
