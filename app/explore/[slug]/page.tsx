import Link from "next/link";
import { notFound } from "next/navigation";
import { getDestination } from "@/lib/destinations/data";
import { searchFestivals } from "@/lib/festivals/search";

export default async function DestinationPage({ params }: { params: { slug: string } }) {
  const d = getDestination(params.slug);
  if (!d) notFound();

  const start = new Date();
  const end = new Date(start.getTime() + 365 * 86_400_000);
  const festivals = await searchFestivals({ start, end, destination: d.name });

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm"><Link href="/explore" className="underline">Explore India</Link> / {d.state}</p>
      <h1 className="mt-2 font-serif text-4xl">{d.name}</h1>
      <p className="mt-3">{d.summary}</p>

      <h2 className="mt-8 font-serif text-2xl text-maroon-600">Best time to visit</h2>
      <p className="mt-2 text-sm">{d.bestTime}</p>
      <p className="mt-2 text-sm"><strong>Watch out:</strong> {d.watchOut}</p>

      <h2 className="mt-8 font-serif text-2xl text-maroon-600">Getting there</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{d.gettingThere.map((t) => <li key={t}>{t}</li>)}</ul>

      <h2 className="mt-8 font-serif text-2xl text-maroon-600">Good to know</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{d.knowBefore.map((t) => <li key={t}>{t}</li>)}</ul>

      <h2 className="mt-8 font-serif text-2xl text-maroon-600">Nearby</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{d.nearby.map((n) => <li key={n.name}><strong>{n.name}:</strong> {n.note}</li>)}</ul>

      <h2 className="mt-8 font-serif text-2xl text-maroon-600">Festivals in the next 12 months</h2>
      {festivals.length === 0 ? (
        <p className="mt-2 text-sm">No festivals in our verified calendar yet.</p>
      ) : (
        <ul className="mt-2 space-y-2 text-sm">
          {festivals.map((f) => (
            <li key={f.id}>
              <strong>{f.name}</strong>, {f.startDate.toISOString().slice(0, 10)} ({f.certainty === "CONFIRMED" ? "confirmed" : "estimated"} date)
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm"><Link href={`/festivals?mode=destination&destination=${encodeURIComponent(d.name)}`} className="underline">Search festivals by date</Link></p>

      <h2 className="mt-8 font-serif text-2xl text-maroon-600">Sources</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        {d.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.label}</a></li>)}
      </ul>
      <p className="mt-2 text-xs">Distances and times are indicative. Confirm permits, park closures and transport before travelling.</p>

      <Link href="/planner" className="mt-8 inline-block rounded bg-saffron-500 px-5 py-2 font-semibold text-forest-900">Plan a trip to {d.name}</Link>
    </article>
  );
}
