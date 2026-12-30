import type { Requirements } from "@/lib/ai/types";
import { parseIsoDate, searchFestivals } from "@/lib/festivals/search";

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

// Reads only from the curated festival table via the shared search. It never invents festivals or dates.
export async function findFestivals(r: Pick<Requirements, "startDate" | "endDate" | "destinations">): Promise<FestivalHit[]> {
  const start = parseIsoDate(r.startDate ?? undefined);
  const endDay = parseIsoDate(r.endDate ?? undefined);
  if (!start || !endDay) return [];
  const end = new Date(endDay.getTime() + 86_400_000 - 1000);
  const names = r.destinations.map((d) => d.trim()).filter(Boolean);

  const lists = names.length
    ? await Promise.all(names.map((destination) => searchFestivals({ start, end, destination })))
    : [await searchFestivals({ start, end })];

  const unique = new Map(lists.flat().map((f) => [f.id, f]));
  return Array.from(unique.values())
    .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    .slice(0, 25)
    .map((f) => ({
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
