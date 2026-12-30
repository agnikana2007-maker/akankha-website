import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type Access = "PUBLIC" | "INVITATION_ONLY" | "PERMISSION_REQUIRED";
export type Certainty = "CONFIRMED" | "ESTIMATED";

export type FestivalFilters = {
  start: Date;
  end: Date;
  destination?: string;
  state?: string;
  category?: string;
  access?: Access;
  certainty?: Certainty;
};

export type RangeParams = { mode?: string; from?: string; to?: string; month?: string; days?: string };

// Common cities and towns mapped to the state used in the festival table.
const PLACE_TO_STATE: Record<string, string> = {
  kolkata: "West Bengal",
  darjeeling: "West Bengal",
  siliguri: "West Bengal",
  puri: "Odisha",
  bhubaneswar: "Odisha",
  mumbai: "Maharashtra",
  pune: "Maharashtra",
  kochi: "Kerala",
  thrissur: "Kerala",
  chennai: "Tamil Nadu",
  madurai: "Tamil Nadu",
  thanjavur: "Tamil Nadu",
  mathura: "Uttar Pradesh",
  vrindavan: "Uttar Pradesh",
  varanasi: "Uttar Pradesh",
};

export function parseIsoDate(s?: string): Date | null {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

const DAY = 86_400_000;

export function resolveRange(p: RangeParams): { start: Date; end: Date } | { error: string } | null {
  if (!p.mode) return null;
  let start: Date | null = null;
  let end: Date | null = null;

  if (p.mode === "destination") {
    start = parseIsoDate(p.from);
    const to = parseIsoDate(p.to);
    if (!start || !to) return { error: "Enter both an arrival and a departure date." };
    end = new Date(to.getTime() + DAY - 1000);
  } else if (p.mode === "india") {
    if (p.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(p.month)) {
      const [y, m] = p.month.split("-").map(Number);
      start = new Date(Date.UTC(y, m - 1, 1));
      end = new Date(Date.UTC(y, m, 0, 23, 59, 59));
    } else {
      start = parseIsoDate(p.from);
      if (!start) return { error: "Choose a travel month, or an arrival date and number of days." };
      const days = Math.min(60, Math.max(1, Number(p.days) || 14));
      end = new Date(start.getTime() + days * DAY - 1000);
    }
  } else {
    return { error: "Unknown search mode." };
  }

  if (end < start) return { error: "The departure date must be on or after the arrival date." };
  if (end.getTime() - start.getTime() > 366 * DAY) return { error: "Please search a period of one year or less." };
  return { start, end };
}

export async function searchFestivals(f: FestivalFilters) {
  const and: Prisma.FestivalWhereInput[] = [{ startDate: { lte: f.end } }, { endDate: { gte: f.start } }];

  if (f.destination) {
    const term = f.destination.trim();
    const mapped = PLACE_TO_STATE[term.toLowerCase()];
    and.push({
      OR: [
        { state: { contains: term, mode: "insensitive" } },
        { name: { contains: term, mode: "insensitive" } },
        { destination: { name: { contains: term, mode: "insensitive" } } },
        { state: "Pan-India" },
        ...(mapped ? [{ state: mapped }] : []),
      ],
    });
  }
  if (f.state) and.push({ state: { equals: f.state, mode: "insensitive" } });
  if (f.category) and.push({ category: { equals: f.category, mode: "insensitive" } });
  if (f.access) and.push({ access: f.access });
  if (f.certainty) and.push({ certainty: f.certainty });

  return prisma.festival.findMany({ where: { AND: and }, orderBy: { startDate: "asc" }, take: 100 });
}

export async function filterOptions() {
  const rows = await prisma.festival.findMany({ select: { state: true, category: true } });
  const states = Array.from(new Set(rows.map((r) => r.state))).sort();
  const categories = Array.from(new Set(rows.map((r) => r.category).filter((c): c is string => !!c))).sort();
  return { states, categories };
}
