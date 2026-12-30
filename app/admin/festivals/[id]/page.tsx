import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(80),
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  certainty: z.enum(["CONFIRMED", "ESTIMATED"]),
  access: z.enum(["PUBLIC", "INVITATION_ONLY", "PERMISSION_REQUIRED"]),
  category: z.string().trim().max(60).optional(),
  significance: z.string().trim().max(600).optional(),
  sourceUrl: z.string().trim().url().max(500).optional().or(z.literal("")),
});

async function updateFestival(fd: FormData) {
  "use server";
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Forbidden");
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const d = p.data;
  const startDate = new Date(`${d.start}T00:00:00Z`);
  const endDate = new Date(`${d.end}T23:59:59Z`);
  if (endDate < startDate) return;
  await prisma.festival.update({
    where: { id: d.id },
    data: {
      name: d.name,
      state: d.state,
      startDate,
      endDate,
      certainty: d.certainty,
      access: d.access,
      category: d.category || null,
      significance: d.significance || null,
      sourceUrl: d.sourceUrl || null,
    },
  });
  revalidatePath("/admin/festivals");
  revalidatePath("/festivals");
  redirect("/admin/festivals");
}

export default async function EditFestival({ params }: { params: { id: string } }) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");
  const f = await prisma.festival.findUnique({ where: { id: params.id } });
  if (!f) notFound();

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-3xl">Edit festival</h1>
      <form action={updateFestival} className="mt-6 grid gap-3 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-2">
        <input type="hidden" name="id" value={f.id} />
        <label className="text-sm">Name<input name="name" required maxLength={120} defaultValue={f.name} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">State (or Pan-India)<input name="state" required maxLength={80} defaultValue={f.state} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Start<input type="date" name="start" required defaultValue={f.startDate.toISOString().slice(0, 10)} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">End<input type="date" name="end" required defaultValue={f.endDate.toISOString().slice(0, 10)} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Category<input name="category" maxLength={60} defaultValue={f.category ?? ""} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Source URL<input type="url" name="sourceUrl" maxLength={500} defaultValue={f.sourceUrl ?? ""} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Date certainty
          <select name="certainty" defaultValue={f.certainty} className="mt-1 w-full rounded border p-2"><option value="ESTIMATED">Estimated</option><option value="CONFIRMED">Confirmed</option></select>
        </label>
        <label className="text-sm">Access
          <select name="access" defaultValue={f.access} className="mt-1 w-full rounded border p-2"><option value="PUBLIC">Public event</option><option value="INVITATION_ONLY">Invitation only</option><option value="PERMISSION_REQUIRED">Permission required</option></select>
        </label>
        <label className="text-sm sm:col-span-2">Significance<textarea name="significance" maxLength={600} rows={3} defaultValue={f.significance ?? ""} className="mt-1 w-full rounded border p-2" /></label>
        <button className="w-fit rounded bg-forest-800 px-4 py-2 text-sand-50">Save changes</button>
      </form>
    </section>
  );
}
