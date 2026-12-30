import { prisma } from "@/lib/prisma";
import type { Requirements } from "@/lib/ai/types";

export type FestivalHit = {
  id: string;
  name: string;
  state: string;
  startDate: string;
  endDate: string;
  certainty: "CONFIRMED" | "ESTIMATED";
  access: "PUBLIC" | "INVITATION_ONLY" | "PERMISSION_REQUIRED";
  significance: string | null;
  sourceUrl: string | null;
};

// Reads only from the curated festival table. It never invents festivals or dates.
export async function findFestivals(r: Pick<Requirements, "startDate" | "endDate" | "destinations">): Promise<FestivalHit[]> {
  if (!r.startDate || !r.endDate) return [];
  const start = new Date(`${r.startDate}T00:00:00Z`);
  const end = new Date(`${r.endDate}T23:59:59Z`);
  const names = r.destinations.map((d) => d.trim()).filter(Boolean);

  const rows = await prisma.festival.findMany({
    where: {
      startDate: { lte: end },
      endDate: { gte: start },
      ...(names.length
        ? {
            OR: [
              ...names.map((n) => ({ state: { contains: n, mode: "insensitive" as const } })),
              ...names.map((n) => ({ destination: { name: { contains: n, mode: "insensitive" as const } } })),
            ],
          }
        : {}),
    },
    orderBy: { startDate: "asc" },
    take: 25,
  });

  return rows.map((f) => ({
    id: f.id,
    name: f.name,
    state: f.state,
    startDate: f.startDate.toISOString().slice(0, 10),
    endDate: f.endDate.toISOString().slice(0, 10),
    certainty: f.certainty,
    access: f.access,
    significance: f.significance,
    sourceUrl: f.sourceUrl,
  }));
}
