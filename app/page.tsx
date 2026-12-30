import Link from "next/link";

const highlights = [
  { title: "Festivals", text: "Find Durga Puja, Diwali, Holi, Onam and more, with confirmed versus estimated dates.", href: "/festivals" },
  { title: "Crafts and artisans", text: "Meet verified weavers, potters and painters and buy directly.", href: "/crafts" },
  { title: "Wear the culture", text: "Sarees, kurtas and sherwanis, ready-made or custom tailored.", href: "/wear" },
  { title: "Guides and photographers", text: "Book verified local guides and keep your memories in an album.", href: "/packages" },
];

export default function Home() {
  return (
    <>
      <section className="bg-forest-800 px-4 py-20 text-sand-50">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl md:text-5xl">Travel India as a living culture</h1>
          <p className="mt-4 text-lg text-sand-100">
            Tell us about your trip by voice or text. Our planner builds an itinerary around festivals, crafts and local experiences.
          </p>
          <Link href="/planner" className="mt-8 inline-block rounded bg-saffron-500 px-6 py-3 font-semibold text-forest-900">
            Start with the AI Trip Planner
          </Link>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map((h) => (
          <Link key={h.title} href={h.href} className="rounded-lg bg-white p-5 shadow-sm transition hover:shadow-md">
            <h2 className="font-serif text-xl text-maroon-600">{h.title}</h2>
            <p className="mt-2 text-sm">{h.text}</p>
          </Link>
        ))}
      </section>
      <p className="mx-auto max-w-3xl px-4 text-center text-sm">
        The original West Bengal prototype pages remain available in this repository while they are ported.
      </p>
    </>
  );
}
