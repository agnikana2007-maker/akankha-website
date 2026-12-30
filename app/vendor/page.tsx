import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { destinations, getDestination } from "@/lib/destinations/data";
import { KIND_BY_VENDOR_TYPE, KIND_LABEL, commissionSplit } from "@/lib/marketplace/kinds";
import { notifyAdmins } from "@/lib/notifications";
import { formatInr } from "@/lib/format";

const listingSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  price: z.coerce.number().positive().max(10_000_000),
  location: z.string().trim().max(120).optional(),
  destination: z.string().max(40).optional(),
});

async function currentVendor() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const vendor = await prisma.vendor.findUnique({ where: { userId: session.user.id } });
  return vendor;
}

async function createListing(fd: FormData) {
  "use server";
  const vendor = await currentVendor();
  if (!vendor || vendor.status !== "APPROVED") return;
  const p = listingSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const destinationSlug = p.data.destination && getDestination(p.data.destination) ? p.data.destination : null;
  await prisma.listing.create({
    data: {
      vendorId: vendor.id,
      kind: KIND_BY_VENDOR_TYPE[vendor.type],
      title: p.data.title,
      description: p.data.description || null,
      priceMinor: Math.round(p.data.price * 100),
      location: p.data.location || vendor.location,
      destinationSlug,
      active: true,
      reviewStatus: "PENDING",
    },
  });
  await notifyAdmins("LISTING_REVIEW", "Listing awaiting review", `${vendor.displayName}: ${p.data.title}`);
  revalidatePath("/vendor");
}

async function toggleListing(fd: FormData) {
  "use server";
  const vendor = await currentVendor();
  const id = String(fd.get("id") ?? "");
  if (!vendor || !id) return;
  const l = await prisma.listing.findFirst({ where: { id, vendorId: vendor.id } });
  if (!l) return;
  await prisma.listing.update({ where: { id }, data: { active: !l.active } });
  revalidatePath("/vendor");
}

const REVIEW_LABEL = { PENDING: "Awaiting review", APPROVED: "Approved", REJECTED: "Not approved" } as const;

export default async function VendorDashboard() {
  const vendor = await currentVendor();
  if (!vendor) {
    return (
      <section className="mx-auto max-w-xl px-4 py-12">
        <h1 className="font-serif text-3xl">Vendor Dashboard</h1>
        <p className="mt-3 text-sm">No vendor profile on this account. <Link href="/become-a-vendor" className="underline">Apply to sell with Akankha</Link>.</p>
      </section>
    );
  }

  const [listings, enquiries] = await Promise.all([
    prisma.listing.findMany({ where: { vendorId: vendor.id }, orderBy: { createdAt: "desc" } }),
    prisma.booking.findMany({
      where: { listing: { vendorId: vendor.id } },
      include: { user: { select: { name: true, email: true } }, listing: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);
  const pct = Number(vendor.commissionPct);

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">{vendor.displayName}</h1>
      <p className="mt-1 text-sm">Verification: {vendor.status === "APPROVED" ? "Approved" : vendor.status === "PENDING" ? "Under review" : "Not approved"}. Platform commission: {pct}% of each sale, deducted from your price.</p>

      {vendor.status === "APPROVED" ? (
        <form action={createListing} className="mt-6 grid gap-3 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-2">
          <h2 className="font-serif text-xl text-maroon-600 sm:col-span-2">New {KIND_LABEL[KIND_BY_VENDOR_TYPE[vendor.type]].toLowerCase()} listing</h2>
          <label className="text-sm">Title<input name="title" required maxLength={120} className="mt-1 w-full rounded border p-2" /></label>
          <label className="text-sm">Price in INR<input type="number" name="price" required min={1} step="any" className="mt-1 w-full rounded border p-2" /></label>
          <label className="text-sm">Location<input name="location" maxLength={120} defaultValue={vendor.location ?? ""} className="mt-1 w-full rounded border p-2" /></label>
          <label className="text-sm">Nearest destination
            <select name="destination" className="mt-1 w-full rounded border p-2"><option value="">None</option>{destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select>
          </label>
          <label className="text-sm sm:col-span-2">Description<textarea name="description" maxLength={1000} rows={3} className="mt-1 w-full rounded border p-2" /></label>
          <p className="text-xs sm:col-span-2">New listings are reviewed by our team before they appear publicly. Experiences involving ceremonies or private rituals need extra review.</p>
          <button className="w-fit rounded bg-forest-800 px-4 py-2 text-sand-50">Submit for review</button>
        </form>
      ) : (
        <p className="mt-6 text-sm">You can add listings once your application is approved.</p>
      )}

      <h2 className="mt-10 font-serif text-2xl">Your listings</h2>
      <ul className="mt-3 space-y-2">
        {listings.length === 0 && <li className="text-sm">No listings yet.</li>}
        {listings.map((l) => (
          <li key={l.id} className="flex items-center justify-between gap-4 rounded bg-white p-3 text-sm shadow-sm">
            <span>{l.title}, {formatInr(l.priceMinor)} (you receive about {formatInr(commissionSplit(l.priceMinor, pct).vendorMinor)}). <span className="rounded bg-sand-100 px-2 py-0.5 text-xs">{REVIEW_LABEL[l.reviewStatus]}</span> <span className="rounded bg-sand-100 px-2 py-0.5 text-xs">{l.active ? "Visible when approved" : "Hidden"}</span></span>
            <form action={toggleListing}><input type="hidden" name="id" value={l.id} /><button className="underline">{l.active ? "Hide" : "Show"}</button></form>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-serif text-2xl">Customer enquiries</h2>
      <ul className="mt-3 space-y-2">
        {enquiries.length === 0 && <li className="text-sm">No enquiries yet.</li>}
        {enquiries.map((b) => (
          <li key={b.id} className="rounded bg-white p-3 text-sm shadow-sm">
            <strong>{b.listing?.title}</strong>, {b.createdAt.toISOString().slice(0, 10)}, {b.status.toLowerCase()}
            {b.sharedWithVendorAt ? <span className="block">Customer: {b.user.name ?? "Not given"}, {b.user.email}</span> : <span className="block text-xs">Customer details not shared.</span>}
            {b.notes && <span className="block">Notes: {b.notes}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
