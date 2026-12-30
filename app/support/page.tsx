import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notifyAdmins } from "@/lib/notifications";

const CATEGORIES = ["BOOKING", "PAYMENT", "REFUND", "SAFETY", "COMPLAINT", "OTHER"] as const;

const schema = z.object({
  category: z.enum(CATEGORIES),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(2000),
});

async function submit(fd: FormData) {
  "use server";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  await prisma.supportRequest.create({ data: { userId: session.user.id, ...p.data } });
  await notifyAdmins("SUPPORT", `Support request: ${p.data.category}`, p.data.subject);
  revalidatePath("/support");
}

export default async function Support() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const requests = await prisma.supportRequest.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" }, take: 20 });

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-serif text-3xl">Contact and Support</h1>
      <p className="mt-2 rounded bg-sand-100 p-3 text-sm">In an emergency in India, call 112, the national emergency number, before contacting us. Complaints, refunds, safety issues and complicated booking problems are handled by our team, not by the AI assistant.</p>

      <form action={submit} className="mt-6 space-y-3 rounded-lg bg-white p-5 shadow-sm">
        <label className="block text-sm">Topic
          <select name="category" className="mt-1 w-full rounded border p-2">{CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>)}</select>
        </label>
        <label className="block text-sm">Subject<input name="subject" required minLength={3} maxLength={120} className="mt-1 w-full rounded border p-2" /></label>
        <label className="block text-sm">How can we help?<textarea name="message" required minLength={10} maxLength={2000} rows={5} className="mt-1 w-full rounded border p-2" /></label>
        <button className="rounded bg-forest-800 px-4 py-2 text-sand-50">Send request</button>
      </form>

      <h2 className="mt-8 font-serif text-2xl">Your requests</h2>
      <ul className="mt-3 space-y-2">
        {requests.length === 0 && <li className="text-sm">No requests yet.</li>}
        {requests.map((r) => (
          <li key={r.id} className="rounded bg-white p-3 text-sm shadow-sm"><strong>{r.subject}</strong> ({r.category.toLowerCase()}), {r.status === "OPEN" ? "open" : "resolved"}, {r.createdAt.toISOString().slice(0, 10)}</li>
        ))}
      </ul>
    </section>
  );
}
