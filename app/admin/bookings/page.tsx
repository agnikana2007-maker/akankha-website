import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { formatInr } from "@/lib/format";

export default async function AdminBookings() {
  await requireAdmin();
  const bookings = await prisma.booking.findMany({
    include: { user: { select: { email: true } }, listing: { select: { title: true } } },
    orderBy: [{ status: "desc" }, { createdAt: "desc" }],
    take: 100,
  });
  const refunds = bookings.filter((b) => b.status === "REFUND_REQUESTED");

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Bookings</h1>
      <p className="mt-2 text-sm">{refunds.length} refund request(s). Payments and refunds will be processed through the payment gateway once it is connected; until then every record here is an enquiry.</p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full bg-white text-left text-sm shadow-sm">
          <thead><tr className="border-b"><th className="p-2">Date</th><th className="p-2">Customer</th><th className="p-2">Type</th><th className="p-2">Item</th><th className="p-2">Source</th><th className="p-2">Amount</th><th className="p-2">Status</th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-b">
                <td className="p-2">{b.createdAt.toISOString().slice(0, 10)}</td>
                <td className="p-2">{b.user.email}</td>
                <td className="p-2">{b.kind}</td>
                <td className="p-2">{b.listing?.title ?? "-"}</td>
                <td className="p-2">{b.provider}</td>
                <td className="p-2">{b.amountMinor ? formatInr(b.amountMinor) : "-"}</td>
                <td className="p-2">{b.status.replace("_", " ").toLowerCase()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
