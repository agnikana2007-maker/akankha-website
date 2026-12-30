import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { cancelBooking } from "@/lib/bookings/service";
import { formatInr } from "@/lib/format";

async function cancel(fd: FormData) {
  "use server";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const id = String(fd.get("id") ?? "");
  if (!id) return;
  try {
    await cancelBooking(session.user.id, id);
  } catch {
    return;
  }
  revalidatePath("/bookings");
}

export default async function MyBookings() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const bookings = await prisma.booking.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" }, take: 50 });

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-serif text-3xl">My Bookings</h1>
      {bookings.length === 0 && <p className="mt-4 text-sm">No bookings or enquiries yet.</p>}
      <ul className="mt-6 space-y-3">
        {bookings.map((b) => (
          <li key={b.id} className="flex items-center justify-between gap-4 rounded-lg bg-white p-4 text-sm shadow-sm">
            <span>
              <strong>{b.kind}</strong>, {b.status.replace("_", " ").toLowerCase()}{b.amountMinor ? `, ${formatInr(b.amountMinor)}` : ""}
              {b.provider === "DEMO" && <span className="ml-2 rounded bg-sand-100 px-2 py-0.5 text-xs">Demo enquiry, not a real reservation</span>}
              <span className="block text-xs">Created {b.createdAt.toISOString().slice(0, 10)}</span>
            </span>
            {(b.status === "ENQUIRY" || b.status === "DRAFT") && (
              <form action={cancel}><input type="hidden" name="id" value={b.id} /><button className="text-maroon-600 underline">Cancel</button></form>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
