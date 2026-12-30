import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { logAudit } from "@/lib/audit";
import { notify } from "@/lib/notifications";
import { VENDOR_TYPE_LABEL } from "@/lib/marketplace/kinds";

const approveSchema = z.object({ id: z.string().min(1), commission: z.coerce.number().min(0).max(30) });
const rejectSchema = z.object({ id: z.string().min(1), reason: z.string().trim().min(3).max(300) });

async function approve(fd: FormData) {
  "use server";
  const session = await requireAdmin();
  const p = approveSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const v = await prisma.vendor.update({
    where: { id: p.data.id },
    data: { status: "APPROVED", verifiedAt: new Date(), rejectionReason: null, commissionPct: p.data.commission },
  });
  await prisma.user.updateMany({ where: { id: v.userId, role: "CUSTOMER" }, data: { role: "VENDOR" } });
  await notify(v.userId, "VENDOR_APPROVED", "You are approved", "Your vendor application was approved. Log out and back in to open your vendor dashboard.");
  await logAudit(session.user.id, "VENDOR_APPROVED", v.id, { commission: p.data.commission });
  revalidatePath("/admin/vendors");
}

async function reject(fd: FormData) {
  "use server";
  const session = await requireAdmin();
  const p = rejectSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const v = await prisma.vendor.update({ where: { id: p.data.id }, data: { status: "REJECTED", rejectionReason: p.data.reason } });
  await prisma.user.updateMany({ where: { id: v.userId, role: "VENDOR" }, data: { role: "CUSTOMER" } });
  await notify(v.userId, "VENDOR_REJECTED", "Vendor application update", `Your vendor profile is not approved: ${p.data.reason}`);
  await logAudit(session.user.id, "VENDOR_REJECTED", v.id, { reason: p.data.reason });
  revalidatePath("/admin/vendors");
}

export default async function AdminVendors() {
  await requireAdmin();
  const vendors = await prisma.vendor.findMany({
    include: { user: { select: { email: true, name: true } }, _count: { select: { listings: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const order = { PENDING: 0, APPROVED: 1, REJECTED: 2 } as const;
  vendors.sort((a, b) => order[a.status] - order[b.status]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Vendors</h1>
      <p className="mt-2 text-sm">Verify identity and craft or service credentials with the applicant before approving. Vendors become publicly bookable only after approval.</p>
      <ul className="mt-6 space-y-3">
        {vendors.length === 0 && <li className="text-sm">No vendors yet.</li>}
        {vendors.map((v) => (
          <li key={v.id} className="rounded-lg bg-white p-4 text-sm shadow-sm">
            <p><strong>{v.displayName}</strong> ({VENDOR_TYPE_LABEL[v.type]}), {v.location ?? "location not given"}</p>
            <p className="text-xs">{v.user.name ?? "No name"}, {v.user.email}, {v._count.listings} listing(s), status: {v.status.toLowerCase()}, commission {Number(v.commissionPct)}%{v.rejectionReason ? `, reason: ${v.rejectionReason}` : ""}</p>
            <div className="mt-3 flex flex-wrap gap-4">
              <form action={approve} className="flex items-end gap-2">
                <input type="hidden" name="id" value={v.id} />
                <label className="text-xs">Commission %<input type="number" name="commission" min={0} max={30} step="0.5" defaultValue={Number(v.commissionPct)} className="ml-1 w-20 rounded border p-1" /></label>
                <button className="rounded bg-forest-800 px-3 py-1 text-sand-50">{v.status === "APPROVED" ? "Update" : "Approve"}</button>
              </form>
              <form action={reject} className="flex items-end gap-2">
                <input type="hidden" name="id" value={v.id} />
                <label className="text-xs">Reason<input name="reason" required minLength={3} maxLength={300} className="ml-1 w-56 rounded border p-1" /></label>
                <button className="rounded border border-maroon-600 px-3 py-1 text-maroon-600">{v.status === "APPROVED" ? "Revoke" : "Reject"}</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
