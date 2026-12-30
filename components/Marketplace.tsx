import { prisma } from "@/lib/prisma";
import { destinations, getDestination } from "@/lib/destinations/data";
import { enquireListing } from "@/lib/marketplace/actions";
import { KIND_LABEL, LISTING_KINDS, ListingKindName, commissionSplit } from "@/lib/marketplace/kinds";
import { formatInr } from "@/lib/format";

type Props = {
  kind?: ListingKindName;
  title: string;
  intro: string;
  searchParams: Record<string, string | undefined>;
  notesHint?: string;
};

export default async function Marketplace({ kind, title, intro, searchParams, notesHint }: Props) {
  const dest = searchParams.destination && getDestination(searchParams.destination) ? searchParams.destination : undefined;
  const requested = LISTING_KINDS.find((k) => k === searchParams.kind);
  const kindFilter = kind ?? requested;

  const listings = await prisma.listing.findMany({
    where: {
      active: true,
      reviewStatus: "APPROVED",
      vendor: { status: "APPROVED" },
      ...(kindFilter ? { kind: kindFilter } : {}),
      ...(dest ? { destinationSlug: dest } : {}),
    },
    include: { vendor: { select: { displayName: true, commissionPct: true } } },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">{title}</h1>
      <p className="mt-2 text-sm">{intro}</p>
      <p className="mt-2 rounded bg-sand-100 p-3 text-sm">Only vendors verified by our team appear here. Enquiries do not take payment. Your name and email are shared with a vendor only when you send them an enquiry.</p>

      <form method="get" className="mt-6 flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-sm">
        {!kind && (
          <label className="text-sm">Category
            <select name="kind" defaultValue={searchParams.kind ?? ""} className="mt-1 block rounded border p-2">
              <option value="">All</option>
              {LISTING_KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
            </select>
          </label>
        )}
        <label className="text-sm">Destination
          <select name="destination" defaultValue={searchParams.destination ?? ""} className="mt-1 block rounded border p-2">
            <option value="">Anywhere</option>
            {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </select>
        </label>
        <button className="rounded bg-forest-800 px-4 py-2 text-sand-50">Filter</button>
      </form>

      {listings.length === 0 && <p className="mt-6 text-sm">No verified listings here yet. Vendors are being onboarded and verified.</p>}

      <ul className="mt-6 grid gap-6 md:grid-cols-2">
        {listings.map((l) => {
          const split = commissionSplit(l.priceMinor, Number(l.vendor.commissionPct));
          return (
            <li key={l.id} className="rounded-lg bg-white p-5 shadow-sm">
              <h2 className="font-serif text-xl text-maroon-600">{l.title}</h2>
              <p className="text-xs">{KIND_LABEL[l.kind]} by {l.vendor.displayName}{l.location ? `, ${l.location}` : ""}</p>
              {l.description && <p className="mt-2 text-sm">{l.description}</p>}
              <p className="mt-2 text-sm"><strong>{formatInr(l.priceMinor)}</strong> <span className="text-xs">set by the vendor; about {formatInr(split.vendorMinor)} goes to them after our {Number(l.vendor.commissionPct)}% commission</span></p>
              <form action={enquireListing} className="mt-3 space-y-2">
                <input type="hidden" name="listingId" value={l.id} />
                <label className="block text-sm">Your requirements
                  <textarea name="notes" maxLength={1000} rows={2} placeholder={notesHint ?? "Dates, group size, questions"} className="mt-1 w-full rounded border p-2" />
                </label>
                <label className="flex items-start gap-2 text-xs"><input type="checkbox" name="consent" required className="mt-0.5" />I agree to share my name, email and the notes above with this vendor.</label>
                <button className="rounded bg-saffron-500 px-4 py-1.5 text-sm font-semibold text-forest-900">Send enquiry</button>
              </form>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
