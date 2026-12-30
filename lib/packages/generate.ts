import { getDestination } from "@/lib/destinations/data";
import { getHotelProvider, getTransportProvider } from "@/lib/providers";
import type { HotelCategory, TransportKind } from "@/lib/providers/types";
import { BudgetSummary, LineItem, summarise } from "@/lib/agents/budget";

// Indicative tax rate applied to included items until live providers return exact taxes. Configure with DEMO_TAX_PCT.
const TAX_PCT = Number(process.env.DEMO_TAX_PCT ?? 12);
const GUIDE_PER_DAY_PAISE = 200000;
const PHOTO_SESSION_PAISE = 600000;

export type PackageInput = { destinationSlug: string; days: number; travellers: number; budgetMinor: number | null };

export type TravelPackage = {
  tier: "BUDGET" | "COMFORT" | "PREMIUM";
  name: string;
  items: LineItem[];
  summary: BudgetSummary;
  itinerary: { day: number; title: string; notes: string[] }[];
  included: string[];
  excluded: string[];
  cancellation: string;
};

const TIERS: { tier: TravelPackage["tier"]; name: string; hotel: HotelCategory; transport: TransportKind }[] = [
  { tier: "BUDGET", name: "Essential", hotel: "BUDGET", transport: "PRIVATE_CAR" },
  { tier: "COMFORT", name: "Comfort", hotel: "FOUR_STAR", transport: "SUV" },
  { tier: "PREMIUM", name: "Premium", hotel: "FIVE_STAR", transport: "SUV" },
];

export async function buildPackages(input: PackageInput): Promise<TravelPackage[] | null> {
  const dest = getDestination(input.destinationSlug);
  if (!dest) return null;

  const nights = Math.max(1, input.days - 1);
  const rooms = Math.ceil(input.travellers / 2);
  const hotels = await getHotelProvider().search({ destination: dest.name, nights, guests: input.travellers });
  const vehicles = await getTransportProvider().search({ days: input.days, passengers: input.travellers });

  const itinerary = Array.from({ length: input.days }, (_, i) => {
    const day = i + 1;
    if (day === 1) return { day, title: `Arrive in ${dest.name}`, notes: dest.gettingThere.slice(0, 1) };
    if (day === input.days) return { day, title: "Departure", notes: ["Check out and transfer to your onward transport."] };
    return { day, title: `Explore ${dest.name}`, notes: dest.knowBefore.slice(0, 1) };
  });

  const packages: TravelPackage[] = [];
  for (const t of TIERS) {
    const hotel = hotels.find((h) => h.category === t.hotel);
    const vehicle = vehicles.find((v) => v.kind === t.transport);
    if (!hotel || !vehicle) continue;
    const vehicleCount = Math.ceil(input.travellers / vehicle.capacity);

    const items: LineItem[] = [
      {
        label: `${hotel.name}: ${rooms} room(s) x ${nights} night(s)`,
        category: "ACCOMMODATION",
        amountMinor: hotel.pricePerNightMinor * rooms * nights,
        currency: "INR",
        taxRatePct: TAX_PCT,
        included: true,
        source: hotel.source,
      },
      {
        label: `${vehicle.label}: ${vehicleCount} vehicle(s) x ${input.days} day(s)`,
        category: "TRANSPORT",
        amountMinor: vehicle.pricePerDayMinor * input.days * vehicleCount,
        currency: "INR",
        taxRatePct: TAX_PCT,
        included: true,
        source: vehicle.source,
      },
      {
        label: `Local guide (optional): ${input.days} day(s)`,
        category: "GUIDE",
        amountMinor: GUIDE_PER_DAY_PAISE * input.days,
        currency: "INR",
        included: false,
        source: "DEMO",
      },
      {
        label: "Professional photography session (optional)",
        category: "PHOTOGRAPHY",
        amountMinor: PHOTO_SESSION_PAISE,
        currency: "INR",
        included: false,
        source: "DEMO",
      },
    ];

    packages.push({
      tier: t.tier,
      name: `${t.name} ${dest.name} (${input.days} days)`,
      items,
      summary: summarise(items, input.budgetMinor),
      itinerary,
      included: ["Accommodation as listed", "Private vehicle with driver as listed"],
      excluded: ["Domestic and international flights", "Visas and travel insurance", "Meals unless stated", "Entry and permit fees", "Personal expenses"],
      cancellation: "Demo packages have no real cancellation terms. A live package will show the supplier's terms before you approve anything.",
    });
  }
  return packages;
}
