import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { destinations, getDestination } from "@/lib/destinations/data";
import { getHotelProvider } from "@/lib/providers";
import { createEnquiry } from "@/lib/bookings/service";
import { formatInr } from "@/lib/format";

const query = z.object({
  destination: z.string(),
  nights: z.coerce.number().int().min(1).max(30),
  guests: z.coerce.number().int().min(1).max(12),
});

async function requestQuote(fd: FormData) {
  "use server";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const p = query.extend({ offerId: z.string() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const dest = getDestination(p.data.destination);
  if (!dest) return;
  const offers = await getHotelProvider().search({ destination: dest.name, nights: p.data.nights, guests: p.data.guests });
  const offer = offers.find((o) => o.id === p.data.offerId);
  if (!offer) return;
  const rooms = Math.ceil(p.data.guests / 2);
  await createEnquiry({
    userId: session.user.id,
    kind: "HOTEL",
    provider: offer.source === "DEMO" ? "DEMO" : "LIVE",
    amountMinor: offer.pricePerNightMinor * p.data.nights * rooms,
    currency: offer.currency,
  });
  redirect("/bookings");
}

export default async function Stays({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const parsed = query.safeParse(searchParams);
  const dest = parsed.success ? getDestination(parsed.data.destination) : undefined;
  const offers = parsed.success && dest ? await getHotelProvider().search({ destination: dest.name, nights: parsed.data.nights, guests: parsed.data.guests }) : null;
  const rooms = parsed.success ? Math.ceil(parsed.data.guests / 2) : 1;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Hotels and Stays</h1>
      <p className="mt-2 rounded bg-sand-100 p-3 text-sm">Demo mode: no live hotel provider is connected. Every option below is an illustrative placeholder with no real availability, rating or review, and cannot be booked.</p>

      <form method="get" className="mt-6 grid gap-3 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-4">
        <label className="text-sm">Destination
          <select name="destination" defaultValue={searchParams.destination ?? "kolkata"} className="mt-1 w-full rounded border p-2">
            {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </select>
        </label>
        <label className="text-sm">Nights<input type="number" name="nights" min={1} max={30} defaultValue={searchParams.nights ?? "3"} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Guests<input type="number" name="guests" min={1} max={12} defaultValue={searchParams.guests ?? "2"} className="mt-1 w-full rounded border p-2" /></label>
        <button className="self-end rounded bg-forest-800 px-4 py-2 text-sand-50">Compare stays</button>
      </form>

      {offers && parsed.success && (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full bg-white text-left text-sm shadow-sm">
            <caption className="p-3 text-left font-serif text-xl">Stay options in {dest?.name}, {parsed.data.nights} night(s), {rooms} room(s)</caption>
            <thead><tr className="border-b"><th className="p-3">Stay</th><th className="p-3">Per night</th><th className="p-3">Stay total before tax</th><th className="p-3">Availability</th><th className="p-3" /></tr></thead>
            <tbody>
              {offers.map((o) => (
                <tr key={o.id} className="border-b align-top">
                  <td className="p-3">{o.name}<span className="ml-2 rounded bg-sand-100 px-2 py-0.5 text-xs">{o.source === "DEMO" ? "Demo" : "Live"}</span><p className="text-xs">{o.note}</p></td>
                  <td className="p-3">{formatInr(o.pricePerNightMinor)}</td>
                  <td className="p-3">{formatInr(o.pricePerNightMinor * parsed.data.nights * rooms)}</td>
                  <td className="p-3">{o.availability === "CONFIRMED" ? "Confirmed" : "Not checked"}</td>
                  <td className="p-3">
                    <form action={requestQuote}>
                      <input type="hidden" name="destination" value={parsed.data.destination} />
                      <input type="hidden" name="nights" value={parsed.data.nights} />
                      <input type="hidden" name="guests" value={parsed.data.guests} />
                      <input type="hidden" name="offerId" value={o.id} />
                      <button className="rounded border border-forest-800 px-3 py-1">Save enquiry</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs">Saving an enquiry only records your interest in My Bookings. It does not reserve a room or charge anything. <Link href="/login" className="underline">Log in</Link> first if prompted.</p>
        </div>
      )}
    </section>
  );
}
