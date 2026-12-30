import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export default async function Dashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [trips, bookings, conversations] = await Promise.all([
    prisma.trip.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.booking.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.conversation.count({ where: { userId: session.user.id } }),
  ]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Welcome, {session.user.name ?? session.user.email}</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl text-maroon-600">My trips</h2>
          {trips.length === 0 ? <p className="mt-2 text-sm">No trips yet. Start with the AI Trip Planner.</p> : (
            <ul className="mt-2 space-y-1 text-sm">{trips.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
          )}
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl text-maroon-600">My bookings</h2>
          {bookings.length === 0 ? <p className="mt-2 text-sm">No bookings yet.</p> : (
            <ul className="mt-2 space-y-1 text-sm">{bookings.map((b) => <li key={b.id}>{b.kind}: {b.status}</li>)}</ul>
          )}
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl text-maroon-600">Planning conversations</h2>
          <p className="mt-2 text-sm">{conversations} saved. Resume them from the planner once it is live.</p>
        </div>
      </div>
    </section>
  );
}
