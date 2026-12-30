import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Requirements, RequirementsSchema } from "./types";
import { logAction } from "./log";
import { extractRequirements, missingFields, questionsFor, checkConsistency } from "@/lib/agents/planning";
import { findFestivals, FestivalHit } from "@/lib/agents/festival";

type Turn = { role: "user" | "assistant"; text: string; at: string };
type Stored = { turns: Turn[]; requirements: Requirements };

export type PlannerReply = {
  conversationId: string;
  reply: string;
  requirements: Requirements;
  missing: string[];
  festivals: FestivalHit[];
  warnings: string[];
};

function summarise(r: Requirements): string {
  const parts = [
    r.destinations.length ? `destinations: ${r.destinations.join(", ")}` : "destinations: open (we will recommend)",
    `${r.startDate} to ${r.endDate} (${r.durationDays} days)`,
    `${r.travellers} traveller(s)`,
    `budget ${r.budgetAmount} ${r.budgetCurrency}`,
  ];
  if (r.hotelCategory) parts.push(`stay: ${r.hotelCategory}`);
  if (r.transport) parts.push(`transport: ${r.transport}`);
  if (r.interests.length) parts.push(`interests: ${r.interests.join(", ")}`);
  return parts.join("; ");
}

export async function handleMessage(a: { userId: string; conversationId?: string; message: string }): Promise<PlannerReply> {
  const existing = a.conversationId
    ? await prisma.conversation.findFirst({ where: { id: a.conversationId, userId: a.userId } })
    : null;
  if (a.conversationId && !existing) throw new Error("Conversation not found");

  const stored: Stored = existing
    ? (existing.messages as unknown as Stored)
    : { turns: [], requirements: RequirementsSchema.parse({}) };

  const requirements = await extractRequirements(a.message, stored.requirements);
  await logAction({ userId: a.userId, agent: "planning", action: "extract_requirements", input: { message: a.message }, output: requirements });

  const missing = missingFields(requirements);
  const warnings = checkConsistency(requirements);
  let festivals: FestivalHit[] = [];
  let reply: string;

  if (missing.length > 0) {
    reply = questionsFor(missing).join(" ");
  } else {
    festivals = await findFestivals(requirements);
    await logAction({ userId: a.userId, agent: "festival", action: "find_festivals", input: requirements, output: { count: festivals.length } });
    const festivalLine = festivals.length
      ? `Festivals in or around your dates: ${festivals.map((f) => `${f.name} (${f.state}, ${f.startDate}, ${f.certainty.toLowerCase()} date, ${f.access.replace("_", " ").toLowerCase()})`).join("; ")}.`
      : "Our verified festival calendar has no matching entries for these dates yet.";
    reply = [
      `Here is what I have: ${summarise(requirements)}.`,
      festivalLine,
      "Hotel, transport and price options will appear once live providers are connected. I will not show estimated prices until then.",
    ].join(" ");
  }

  const now = new Date().toISOString();
  const next: Stored = {
    requirements,
    turns: [...stored.turns, { role: "user", text: a.message, at: now }, { role: "assistant", text: reply, at: now }],
  };
  const payload = next as unknown as Prisma.InputJsonValue;

  const saved = existing
    ? await prisma.conversation.update({ where: { id: existing.id }, data: { messages: payload } })
    : await prisma.conversation.create({ data: { userId: a.userId, messages: payload } });

  return { conversationId: saved.id, reply, requirements, missing, festivals, warnings };
}
