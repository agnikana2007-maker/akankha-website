import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { logAudit } from "@/lib/audit";
import { notify } from "@/lib/notifications";

const schema = z.object({ id: z.string().min(1), reply: z.string().trim().min(3).max(1000) });

async function resolve(fd: FormData) {
  "use server";
  const session = await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const r = await prisma.supportRequest.update({ where: { id: p.data.id }, data: { status: "RESOLVED", resolvedAt: new Date() } });
  await notify(r.userId, "SUPPORT_REPLY", `Re: ${r.subject}`, p.data.reply);
  await logAudit(session.user.id, "SUPPORT_RESOLVED", r.id);
  revalidatePath("/admin/support");
}

export default async function AdminSupport() {
  await requireAdmin();
  const requests = await prisma.supportRequest.findMany({
    include: { user: { select: { email: true, name: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
  });

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-serif text-3xl">Support requests</h1>
      <p className="mt-2 text-sm">Safety issues should be handled first. The reply is delivered to the customer as an in-app notification.</p>
      <ul className="mt-6 space-y-3">
        {requests.length === 0 && <li className="text-sm">No requests.</li>}
        {requests.map((r) => (
          <li key={r.id} className="rounded-lg bg-white p-4 text-sm shadow-sm">
            <p><strong>{r.subject}</strong> <span className="rounded bg-sand-100 px-2 py-0.5 text-xs">{r.category.toLowerCase()}</span> <span className="rounded bg-sand-100 px-2 py-0.5 text-xs">{r.status.toLowerCase()}</span></p>
            <p className="text-xs">{r.user.name ?? "No name"}, {r.user.email}, {r.createdAt.toISOString().slice(0, 10)}</p>
            <p className="mt-2">{r.message}</p>
            {r.status === "OPEN" && (
              <form action={resolve} className="mt-3 flex items-end gap-2">
                <input type="hidden" name="id" value={r.id} />
                <label className="flex-1 text-xs">Reply to customer<input name="reply" required minLength={3} maxLength={1000} className="mt-1 w-full rounded border p-1" /></label>
                <button className="rounded bg-forest-800 px-3 py-1 text-sand-50">Send and resolve</button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
