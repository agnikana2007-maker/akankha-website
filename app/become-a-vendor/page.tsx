import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { VENDOR_TYPES, VENDOR_TYPE_LABEL } from "@/lib/marketplace/kinds";
import { notifyAdmins } from "@/lib/notifications";

const schema = z.object({
  type: z.enum(VENDOR_TYPES),
  displayName: z.string().trim().min(2).max(80),
  location: z.string().trim().max(120).optional(),
});

async function apply(fd: FormData) {
  "use server";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const existing = await prisma.vendor.findUnique({ where: { userId: session.user.id } });
  if (existing) return;
  await prisma.vendor.create({
    data: { userId: session.user.id, type: p.data.type, displayName: p.data.displayName, location: p.data.location || null },
  });
  await notifyAdmins("VENDOR_REVIEW", "Vendor application", `${p.data.displayName} (${p.data.type}) applied to join the marketplace.`);
  revalidatePath("/become-a-vendor");
}

export default async function BecomeVendor() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const vendor = await prisma.vendor.findUnique({ where: { userId: session.user.id } });

  return (
    <section className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-serif text-3xl">Sell with Akankha</h1>
      <p className="mt-2 text-sm">Artisans, designers, guides, photographers, experience organisers, local transport providers and homestay owners can apply. Every vendor is reviewed by our team before appearing publicly.</p>

      {vendor ? (
        <div className="mt-6 rounded-lg bg-white p-5 text-sm shadow-sm">
          <p><strong>{vendor.displayName}</strong> ({VENDOR_TYPE_LABEL[vendor.type]})</p>
          <p className="mt-2">Status: {vendor.status === "PENDING" ? "Under review" : vendor.status === "APPROVED" ? "Approved" : "Not approved"}</p>
          {vendor.status === "REJECTED" && vendor.rejectionReason && <p className="mt-1">Reason: {vendor.rejectionReason}</p>}
          {vendor.status === "APPROVED" && <p className="mt-3"><Link href="/vendor" className="underline">Open your vendor dashboard</Link> (you may need to log out and back in once to refresh your access).</p>}
        </div>
      ) : (
        <form action={apply} className="mt-6 space-y-4 rounded-lg bg-white p-5 shadow-sm">
          <label className="block text-sm">I am a
            <select name="type" className="mt-1 w-full rounded border p-2">{VENDOR_TYPES.map((t) => <option key={t} value={t}>{VENDOR_TYPE_LABEL[t]}</option>)}</select>
          </label>
          <label className="block text-sm">Business or display name<input name="displayName" required minLength={2} maxLength={80} className="mt-1 w-full rounded border p-2" /></label>
          <label className="block text-sm">Town or village, state<input name="location" maxLength={120} className="mt-1 w-full rounded border p-2" /></label>
          <button className="rounded bg-forest-800 px-4 py-2 text-sand-50">Submit application</button>
        </form>
      )}
    </section>
  );
}
