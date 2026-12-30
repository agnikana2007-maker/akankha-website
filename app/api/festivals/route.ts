import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/rateLimit";
import { resolveRange, searchFestivals } from "@/lib/festivals/search";

const query = z.object({
  mode: z.enum(["destination", "india"]),
  from: z.string().optional(),
  to: z.string().optional(),
  month: z.string().optional(),
  days: z.string().optional(),
  destination: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  category: z.string().max(80).optional(),
  access: z.enum(["PUBLIC", "INVITATION_ONLY", "PERMISSION_REQUIRED"]).optional(),
  certainty: z.enum(["CONFIRMED", "ESTIMATED"]).optional(),
});

export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!rateLimit(`festivals:${ip}`, 60, 60_000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const raw = Object.fromEntries(new URL(req.url).searchParams.entries());
  const parsed = query.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Invalid search." }, { status: 400 });

  const range = resolveRange(parsed.data);
  if (!range || "error" in range) {
    return NextResponse.json({ error: range?.error ?? "Invalid search." }, { status: 400 });
  }
  const festivals = await searchFestivals({ ...range, ...parsed.data });
  return NextResponse.json({ count: festivals.length, festivals });
}
