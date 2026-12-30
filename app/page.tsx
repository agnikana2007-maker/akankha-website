import Link from "next/link";
import { WindowSeatDepthHero } from "@/components/ui/window-seat-depth-hero";

const highlights = [
  { title: "Festivals", text: "Find Durga Puja, Diwali, Holi, Onam and more, with confirmed versus estimated dates.", href: "/festivals" },
  { title: "Crafts and artisans", text: "Meet verified weavers, potters and painters and buy directly.", href: "/crafts" },
  { title: "Wear the culture", text: "Sarees, kurtas and sherwanis, ready-made or custom tailored.", href: "/wear" },
  { title: "Guides and photographers", text: "Book verified local guides and keep your memories in an album.", href: "/packages" },
];

export default function Home() {
  return (
    <>
      <WindowSeatDepthHero />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map((h) => (
          <Link key={h.title} href={h.href} className="rounded-lg bg-white p-5 shadow-sm transition hover:shadow-md">
            <h2 className="font-serif text-xl text-maroon-600">{h.title}</h2>
            <p className="mt-2 text-sm">{h.text}</p>
          </Link>
        ))}
      </section>
      <p className="mx-auto max-w-3xl px-4 text-center text-sm">
        Detailed destination guides are live for West Bengal. Other regions are added as each is researched and verified.
      </p>
    </>
  );
}
