import { PrismaClient } from "@prisma/client";
import { destinations } from "../lib/destinations/data";

const prisma = new PrismaClient();

// Safe to re-run: matches existing rows by name.
async function main() {
  for (const d of destinations) {
    const existing = await prisma.destination.findFirst({ where: { name: d.name } });
    const data = { name: d.name, state: d.state, lat: d.lat, lng: d.lng, bestMonths: d.bestTime, summary: d.summary };
    if (existing) await prisma.destination.update({ where: { id: existing.id }, data });
    else await prisma.destination.create({ data });
  }
  console.log(`Loaded ${destinations.length} destinations.`);
}

main().finally(() => prisma.$disconnect());
