"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type SelectorItem = {
  slug: string;
  name: string;
  state: string;
  summary: string;
  bestTime?: string;
  href?: string;
  cta?: string;
};

const ICONS: Record<string, string> = {
  kolkata: "\u{1F3DB}\uFE0F",
  darjeeling: "\u{1F375}",
  digha: "\u{1F30A}",
  sundarbans: "\u{1F405}",
  dooars: "\u{1F98F}",
  varanasi: "\u{1FA94}",
  jaipur: "\u{1F3F0}",
  kerala: "\u{1F334}",
};

const GRADIENTS: Record<string, string> = {
  kolkata: "linear-gradient(135deg, #8a2a2b, #f2a541)",
  darjeeling: "linear-gradient(135deg, #16301f, #7aa57a)",
  digha: "linear-gradient(135deg, #0b3c5d, #7ec8e3)",
  sundarbans: "linear-gradient(135deg, #0f1f17, #2f6b4a)",
  dooars: "linear-gradient(135deg, #1f4530, #c9a227)",
  varanasi: "linear-gradient(135deg, #5b2a0e, #f2a541)",
  jaipur: "linear-gradient(135deg, #a8325e, #f2b8a0)",
  kerala: "linear-gradient(135deg, #0f3d2e, #5fb98a)",
};

const FALLBACK_GRADIENT = "linear-gradient(135deg, #16301f, #e58a1f)";

export default function ExploreSelector({ items, heightClass = "h-[620px] md:h-[440px]" }: { items: SelectorItem[]; heightClass?: string }) {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const count = items.length;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];
    if (reduce) {
      setShown(count);
    } else {
      for (let i = 0; i < count; i++) {
        timers.push(window.setTimeout(() => setShown(i + 1), 150 * i));
      }
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [count]);

  return (
    <div
      role="group"
      aria-label="Destinations"
      className={`flex w-full flex-col overflow-hidden rounded-xl bg-forest-900 text-left shadow-lg md:flex-row ${heightClass}`}
    >
      {items.map((d, i) => {
        const isActive = i === active;
        const visible = i < shown;
        const bg = `url('/images/destinations/${d.slug}.jpg'), ${GRADIENTS[d.slug] ?? FALLBACK_GRADIENT}`;
        const href = d.href ?? `/explore/${d.slug}`;
        const cta = d.cta ?? `Explore ${d.name}`;
        const interactiveClass =
          "absolute inset-0 block text-left text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-saffron-400";

        const label = (
          <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border-2 border-white/30 bg-black/50 text-xl backdrop-blur"
            >
              {ICONS[d.slug] ?? "\u{1F4CD}"}
            </span>
            <span
              className={`min-w-0 transition-all duration-700 ease-in-out motion-reduce:transition-none ${
                isActive ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-6 opacity-0"
              }`}
            >
              <span className="block font-serif text-xl font-bold">{d.name}</span>
              <span className="block text-xs text-sand-100">{d.state}</span>
              <span className="mt-1 block line-clamp-3 text-sm text-sand-50">{d.summary}</span>
              {d.bestTime && <span className="mt-1 block line-clamp-2 text-xs text-sand-100">Best time: {d.bestTime}</span>}
              <span className="mt-2 inline-block rounded bg-saffron-500 px-3 py-1 text-xs font-semibold text-forest-900">
                {`${cta} \u2192`}
              </span>
            </span>
          </span>
        );

        return (
          <div
            key={d.slug}
            className={`relative min-h-[64px] overflow-hidden border-2 transition-all duration-700 ease-in-out motion-reduce:transition-none md:min-h-0 md:min-w-[64px] ${
              isActive ? "border-sand-50" : "border-forest-800"
            }`}
            style={{ flex: isActive ? "6 1 0%" : "1 1 0%", opacity: visible ? 1 : 0, zIndex: isActive ? 10 : 1 }}
          >
            <div
              aria-hidden="true"
              className={`absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-in-out motion-reduce:transition-none ${
                isActive ? "scale-100" : "scale-110"
              }`}
              style={{ backgroundImage: bg }}
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent transition-opacity duration-700 motion-reduce:transition-none ${
                isActive ? "opacity-100" : "opacity-60"
              }`}
            />
            {isActive ? (
              <Link href={href} className={interactiveClass}>
                {label}
              </Link>
            ) : (
              <button
                type="button"
                aria-label={`Show ${d.name}`}
                onClick={() => setActive(i)}
                className={interactiveClass}
              >
                {label}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
