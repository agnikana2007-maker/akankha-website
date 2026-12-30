export type OfferSource = "LIVE" | "DEMO";

export type HotelCategory = "BUDGET" | "THREE_STAR" | "FOUR_STAR" | "FIVE_STAR" | "HERITAGE" | "BOUTIQUE" | "HOMESTAY" | "ECO";

export type HotelQuery = { destination: string; nights: number; guests: number; category?: HotelCategory };

export type HotelOffer = {
  id: string;
  name: string;
  category: HotelCategory;
  destination: string;
  pricePerNightMinor: number;
  currency: "INR";
  source: OfferSource;
  availability: "UNKNOWN" | "CONFIRMED";
  note: string;
};

export type TransportKind = "PRIVATE_CAR" | "SUV" | "TEMPO_TRAVELLER";

export type TransportQuery = { days: number; passengers: number };

export type TransportOffer = {
  id: string;
  kind: TransportKind;
  label: string;
  capacity: number;
  pricePerDayMinor: number;
  currency: "INR";
  source: OfferSource;
  note: string;
};

// Live adapters (for example Amadeus for hotels and flights) implement these interfaces.
export interface HotelProvider {
  name: string;
  search(q: HotelQuery): Promise<HotelOffer[]>;
}

export interface TransportProvider {
  name: string;
  search(q: TransportQuery): Promise<TransportOffer[]>;
}
