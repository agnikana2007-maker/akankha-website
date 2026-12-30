import Link from "next/link";
import { destinations } from "@/lib/destinations/data";
import ExploreSelector from "@/components/ExploreSelector";

export default function Explore() {
  const items = destinations.map((d) => ({
    slug: d.slug,
    name: d.name,
    state: d.state,
    summary: d.summary,
    bestTime: d.bestTime,
  }));

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Explore India</h1>
      <p className="mt-2 text-sm">We are starting with West Bengal and adding more regions as each is researched and verified.</p>

      <div className="mt-8">
        <ExploreSelector items={items} />
      </div>

      <h2 className="mt-12 font-serif text-2xl">All destinations</h2>
      <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((d) => (
          <li key={d.slug}>
            <Link href={`/explore/${d.slug}`} className="block h-full rounded-lg bg-white p-5 shadow-sm transition hover:shadow-md">
              <h3 className="font-serif text-xl text-maroon-600">{d.name}</h3>
              <p className="text-xs">{d.state}</p>
              <p className="mt-2 text-sm">{d.summary}</p>
              <p className="mt-3 text-xs"><strong>Best time:</strong> {d.bestTime}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
