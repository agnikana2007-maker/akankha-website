import type { HotelCategory, HotelProvider, TransportKind, TransportProvider } from "./types";

// DEMO DATA ONLY. These are illustrative placeholders, not real hotels, prices, availability or reviews.
const HOTEL_PRICE_PAISE: Record<HotelCategory, number> = {
  BUDGET: 150000,
  THREE_STAR: 350000,
  FOUR_STAR: 600000,
  FIVE_STAR: 1200000,
  HERITAGE: 900000,
  BOUTIQUE: 700000,
  HOMESTAY: 250000,
  ECO: 500000,
};

const HOTEL_LABEL: Record<HotelCategory, string> = {
  BUDGET: "Budget hotel",
  THREE_STAR: "Three-star hotel",
  FOUR_STAR: "Four-star hotel",
  FIVE_STAR: "Five-star hotel",
  HERITAGE: "Heritage hotel",
  BOUTIQUE: "Boutique hotel",
  HOMESTAY: "Homestay",
  ECO: "Eco-friendly stay",
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const demoHotels: HotelProvider = {
  name: "DEMO",
  async search(q) {
    const cats = q.category ? [q.category] : (Object.keys(HOTEL_PRICE_PAISE) as HotelCategory[]);
    return cats.map((category) => ({
      id: `demo-hotel-${slug(q.destination)}-${category}`,
      name: `Sample ${HOTEL_LABEL[category].toLowerCase()} in ${q.destination} (demo)`,
      category,
      destination: q.destination,
      pricePerNightMinor: HOTEL_PRICE_PAISE[category],
      currency: "INR" as const,
      source: "DEMO" as const,
      availability: "UNKNOWN" as const,
      note: "Illustrative price. Real availability, rates, reviews and cancellation terms need a live hotel provider.",
    }));
  },
};

const TRANSPORT: Record<TransportKind, { label: string; capacity: number; paise: number }> = {
  PRIVATE_CAR: { label: "Private car with driver", capacity: 4, paise: 350000 },
  SUV: { label: "SUV with driver", capacity: 6, paise: 500000 },
  TEMPO_TRAVELLER: { label: "Tempo traveller", capacity: 12, paise: 750000 },
};

export const demoTransport: TransportProvider = {
  name: "DEMO",
  async search() {
    return (Object.keys(TRANSPORT) as TransportKind[]).map((kind) => ({
      id: `demo-transport-${kind}`,
      kind,
      label: TRANSPORT[kind].label,
      capacity: TRANSPORT[kind].capacity,
      pricePerDayMinor: TRANSPORT[kind].paise,
      currency: "INR" as const,
      source: "DEMO" as const,
      note: "Illustrative daily rate. Actual operator quotes are needed.",
    }));
  },
};
