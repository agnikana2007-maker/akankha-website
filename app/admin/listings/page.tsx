import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { logAudit } from "@/lib/audit";
import { notify } from "@/lib/notifications";
import { KIND_LABEL } from "@/lib/marketplace/kinds";
import { formatInr } from "@/lib/format";

const idSchema = z.object({ id: z.string().min(1) });
const rejectSchema = idSchema.extend({ reason: z.string().trim().min(3).max(300) });

async function approve(fd: FormData) {
  "use server";
  const session = await requireAdmin();
  const p = idSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const l = await prisma.listing.update({ where: { id: p.data.id }, data: { reviewStatus: "APPROVED" }, include: { vendor: true } });
  await notify(l.vendor.userId, "LISTING_APPROVED", "Listing approved", `"${l.title}" is now visible to customers.`);
  await logAudit(session.user.id, "LISTING_APPROVED", l.id);
  revalidatePath("/admin/listings");
}

async function reject(fd: FormData) {
  "use server";
  const session = await requireAdmin();
  const p = rejectSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const l = await prisma.listing.update({ where: { id: p.data.id }, data: { reviewStatus: "REJECTED" }, include: { vendor: true } });
  await notify(l.vendor.userId, "LISTING_REJECTED", "Listing not approved", `"${l.title}": ${p.data.reason}`);
  await logAudit(session.user.id, "LISTING_REJECTED", l.id, { reason: p.data.reason });
  revalidatePath("/admin/listings");
}

export default async function AdminListings() {
  await requireAdmin();
  const listings = await prisma.listing.findMany({
    where: { reviewStatus: "PENDING" },
    include: { vendor: { select: { displayName: true, status: true } } },
    orderBy: { createdAt: "asc" },
    take: 100,
  });

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Listings awaiting review</h1>
      <p className="mt-2 text-sm">Check that descriptions are accurate and that any cultural experience respects the community. Do not approve listings that promise access to private ceremonies or weddings without the host's explicit invitation process.</p>
      <ul className="mt-6 space-y-3">
        {listings.length === 0 && <li className="text-sm">Nothing waiting.</li>}
        {listings.map((l) => (
          <li key={l.id} className="rounded-lg bg-white p-4 text-sm shadow-sm">
            <p><strong>{l.title}</strong>, {KIND_LABEL[l.kind]}, {formatInr(l.priceMinor)}</p>
            <p className="text-xs">By {l.vendor.displayName} (vendor {l.vendor.status.toLowerCase()}){l.location ? `, ${l.location}` : ""}</p>
            {l.description && <p className="mt-2">{l.description}</p>}
            <div className="mt-3 flex flex-wrap gap-4">
              <form action={approve}><input type="hidden" name="id" value={l.id} /><button className="rounded bg-forest-800 px-3 py-1 text-sand-50">Approve</button></form>
              <form action={reject} className="flex items-end gap-2">
                <input type="hidden" name="id" value={l.id} />
                <label className="text-xs">Reason<input name="reason" required minLength={3} maxLength={300} className="ml-1 w-56 rounded border p-1" /></label>
                <button className="rounded border border-maroon-600 px-3 py-1 text-maroon-600">Reject</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
