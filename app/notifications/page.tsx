import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function markAllRead() {
  "use server";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  await prisma.notification.updateMany({ where: { userId: session.user.id, readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/notifications");
}

export default async function Notifications() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const items = await prisma.notification.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" }, take: 50 });

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-serif text-3xl">Notifications</h1>
      <form action={markAllRead} className="mt-3"><button className="text-sm underline">Mark all as read</button></form>
      {items.length === 0 && <p className="mt-4 text-sm">Nothing here yet.</p>}
      <ul className="mt-4 space-y-2">
        {items.map((n) => (
          <li key={n.id} className="rounded bg-white p-3 text-sm shadow-sm">
            <strong>{n.title}</strong>{!n.readAt && <span className="ml-2 rounded bg-saffron-400 px-2 py-0.5 text-xs">New</span>}
            <span className="block">{n.body}</span>
            <span className="block text-xs">{n.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
