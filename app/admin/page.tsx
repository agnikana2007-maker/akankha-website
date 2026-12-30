import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export default async function AdminHome() {
  await requireAdmin();
  const [pendingVendors, pendingListings, openSupport, refunds] = await Promise.all([
    prisma.vendor.count({ where: { status: "PENDING" } }),
    prisma.listing.count({ where: { reviewStatus: "PENDING" } }),
    prisma.supportRequest.count({ where: { status: "OPEN" } }),
    prisma.booking.count({ where: { status: "REFUND_REQUESTED" } }),
  ]);

  const items: [string, string, number | null][] = [
    ["Vendor applications", "/admin/vendors", pendingVendors],
    ["Listings awaiting review", "/admin/listings", pendingListings],
    ["Open support requests", "/admin/support", openSupport],
    ["Bookings and refund requests", "/admin/bookings", refunds],
    ["Festival calendar", "/admin/festivals", null],
    ["Customers", "/admin/customers", null],
    ["Analytics", "/admin/analytics", null],
    ["AI activity and failures", "/admin/ai-activity", null],
  ];

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-serif text-3xl">Admin Dashboard</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {items.map(([label, href, count]) => (
          <li key={href}>
            <Link href={href} className="block rounded-lg bg-white p-5 shadow-sm hover:shadow-md">
              <span className="font-serif text-xl text-maroon-600">{label}</span>
              {count !== null && <span className="ml-2 rounded bg-saffron-400 px-2 py-0.5 text-sm">{count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
