import type { HotelProvider, TransportProvider } from "./types";
import { demoHotels, demoTransport } from "./demo";

// Swap these for live adapters once credentials exist (for example an Amadeus HotelProvider).
// Until then every offer is labelled DEMO and cannot be confirmed as a booking.
export function getHotelProvider(): HotelProvider {
  return demoHotels;
}

export function getTransportProvider(): TransportProvider {
  return demoTransport;
}
