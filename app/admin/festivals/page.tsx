import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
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

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Forbidden");
}

async function createFestival(fd: FormData) {
  "use server";
  await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const d = p.data;
  const startDate = new Date(`${d.start}T00:00:00Z`);
  const endDate = new Date(`${d.end}T23:59:59Z`);
  if (endDate < startDate) return;
  await prisma.festival.create({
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
}

async function deleteFestival(fd: FormData) {
  "use server";
  await requireAdmin();
  const id = String(fd.get("id") ?? "");
  if (!id) return;
  await prisma.festival.delete({ where: { id } });
  revalidatePath("/admin/festivals");
  revalidatePath("/festivals");
}

export default async function AdminFestivals() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");
  const festivals = await prisma.festival.findMany({ orderBy: { startDate: "asc" }, take: 200 });

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Festival calendar</h1>
      <form action={createFestival} className="mt-6 grid gap-3 rounded-lg bg-white p-5 shadow-sm sm:grid-cols-3">
        <label className="text-sm">Name<input name="name" required maxLength={120} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">State (or Pan-India)<input name="state" required maxLength={80} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Category<input name="category" maxLength={60} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Start<input type="date" name="start" required className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">End<input type="date" name="end" required className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Source URL<input type="url" name="sourceUrl" maxLength={500} className="mt-1 w-full rounded border p-2" /></label>
        <label className="text-sm">Date certainty
          <select name="certainty" className="mt-1 w-full rounded border p-2"><option value="ESTIMATED">Estimated</option><option value="CONFIRMED">Confirmed</option></select>
        </label>
        <label className="text-sm">Access
          <select name="access" className="mt-1 w-full rounded border p-2"><option value="PUBLIC">Public event</option><option value="INVITATION_ONLY">Invitation only</option><option value="PERMISSION_REQUIRED">Permission required</option></select>
        </label>
        <label className="text-sm sm:col-span-3">Significance<textarea name="significance" maxLength={600} rows={2} className="mt-1 w-full rounded border p-2" /></label>
        <button className="w-fit rounded bg-forest-800 px-4 py-2 text-sand-50">Add festival</button>
      </form>

      <ul className="mt-8 space-y-2">
        {festivals.map((f) => (
          <li key={f.id} className="flex items-center justify-between gap-4 rounded bg-white p-3 text-sm shadow-sm">
            <span>{f.name} ({f.state}) {f.startDate.toISOString().slice(0, 10)} to {f.endDate.toISOString().slice(0, 10)}, {f.certainty.toLowerCase()}, {f.access.replace("_", " ").toLowerCase()}</span>
            <span className="flex gap-4">
              <Link href={`/admin/festivals/${f.id}`} className="underline">Edit</Link>
              <form action={deleteFestival}><input type="hidden" name="id" value={f.id} /><button className="text-maroon-600 underline">Delete</button></form>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
