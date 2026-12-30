import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { destinations } from "@/lib/destinations/data";
import { buildPackages } from "@/lib/packages/generate";
import { createEnquiry } from "@/lib/bookings/service";
import { formatInr } from "@/lib/format";

const input = z.object({
  destination: z.string(),
  days: z.coerce.number().int().min(2).max(14),
  travellers: z.coerce.number().int().min(1).max(12),
  budget: z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().positive().optional()),
});

async function requestQuote(fd: FormData) {
  "use server";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const p = input.extend({ tier: z.enum(["BUDGET", "COMFORT", "PREMIUM"]) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const packages = await buildPackages({
    destinationSlug: p.data.destination,
    days: p.data.days,
    travellers: p.data.travellers,
    budgetMinor: p.data.budget ? Math.round(p.data.budget * 100) : null,
  });
  const chosen = packages?.find((x) => x.tier === p.data.tier);
  if (!chosen) return;
  await createEnquiry({
    userId: session.user.id,
    kind: "PACKAGE",
    provider: chosen.summary.containsDemoPrices ? "DEMO" : "LIVE",
    amountMinor: chosen.summary.totalMinor,
    currency: chosen.summary.currency,
  });
  redirect("/bookings");
}

export default async function Packages({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const parsed = input.safeParse(searchParams);
  const packages = parsed.success
    ? await buildPackages({
        destinationSlug: parsed.data.destination,
        days: parsed.data.days,
        travellers: parsed.data.travellers,
        budgetMinor: parsed.data.budget ? Math.round(parsed.data.budget * 100) : null,
      })
    : null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Tour Packages</h1>
      <p className="mt-2 rounded bg-sand-100 p-3 text-sm">Demo mode: prices are illustrative and taxes are an indicative rate. Nothing here is a live quote, and packages cannot be booked until live providers are connected. Amounts are in Indian rupees.</p>

      <form method="get" className="mt-6 grid gap-3 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-5">
        <label className="text-sm">Destination
          <select name="destination" defaultValue={searchParams.destination ?? "kolkata"} className="mt-1 w-full rounded border p-2">
            {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </select>
        </label>
        <label className="text-sm">Days<input type="number" name="days" min={2} max={14} defaultValue={searchParams.days ?? "4"} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Travellers<input type="number" name="travellers" min={1} max={12} defaultValue={searchParams.travellers ?? "2"} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Budget (INR, optional)<input type="number" name="budget" min={1} defaultValue={searchParams.budget ?? ""} className="mt-1 w-full rounded border p-2" /></label>
        <button className="self-end rounded bg-forest-800 px-4 py-2 text-sand-50">Build packages</button>
      </form>

      {packages && parsed.success && (
        <div className="mt-8 space-y-8">
          {packages.map((pkg) => (
            <article key={pkg.tier} className="rounded-lg bg-white p-6 shadow-sm">
              <h2 className="font-serif text-2xl text-maroon-600">{pkg.name}</h2>
              <p className="mt-1 text-sm">Estimated total: <strong>{formatInr(pkg.summary.totalMinor)}</strong> ({formatInr(pkg.summary.subtotalMinor)} plus {formatInr(pkg.summary.taxMinor)} indicative tax)</p>
              {pkg.summary.withinBudget !== null && (
                <p className="text-sm">{pkg.summary.withinBudget ? `Within your budget, with ${formatInr(pkg.summary.remainingMinor ?? 0)} left.` : `Over your budget by ${formatInr(Math.abs(pkg.summary.remainingMinor ?? 0))}.`}</p>
              )}

              <h3 className="mt-4 font-semibold">Priced items</h3>
              <ul className="mt-1 space-y-1 text-sm">
                {pkg.items.map((i) => (
                  <li key={i.label}>{i.label}: {formatInr(i.amountMinor)} <span className="ml-1 rounded bg-sand-100 px-2 py-0.5 text-xs">{i.included ? "Included" : "Optional"}</span><span className="ml-1 rounded bg-sand-100 px-2 py-0.5 text-xs">{i.source === "DEMO" ? "Demo price" : "Live price"}</span></li>
                ))}
              </ul>
              <p className="mt-1 text-xs">Optional services add {formatInr(pkg.summary.optionalMinor)} if selected.</p>

              <h3 className="mt-4 font-semibold">Day by day</h3>
              <ol className="mt-1 space-y-1 text-sm">
                {pkg.itinerary.map((d) => <li key={d.day}><strong>Day {d.day}: {d.title}.</strong> {d.notes.join(" ")}</li>)}
              </ol>

              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div><h3 className="font-semibold">Included</h3><ul className="list-disc pl-5">{pkg.included.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div><h3 className="font-semibold">Not included</h3><ul className="list-disc pl-5">{pkg.excluded.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
              <p className="mt-3 text-xs">{pkg.cancellation}</p>

              <form action={requestQuote} className="mt-4">
                <input type="hidden" name="destination" value={parsed.data.destination} />
                <input type="hidden" name="days" value={parsed.data.days} />
                <input type="hidden" name="travellers" value={parsed.data.travellers} />
                <input type="hidden" name="budget" value={parsed.data.budget ?? ""} />
                <input type="hidden" name="tier" value={pkg.tier} />
                <button className="rounded bg-saffron-500 px-4 py-2 font-semibold text-forest-900">Save as enquiry</button>
              </form>
            </article>
          ))}
          <p className="text-xs">Saving an enquiry records it in My Bookings. It does not reserve anything or take payment. <Link href="/login" className="underline">Log in</Link> if prompted.</p>
        </div>
      )}
    </section>
  );
}
