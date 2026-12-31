import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { formatInr } from "@/lib/format";

function Table({ title, rows }: { title: string; rows: [string, number | string][] }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-sm">
      <h2 className="font-serif text-xl text-maroon-600">{title}</h2>
      <ul className="mt-2 space-y-1 text-sm">
        {rows.length === 0 && <li>No data yet.</li>}
        {rows.map(([k, v]) => <li key={k} className="flex justify-between"><span>{k}</span><strong>{v}</strong></li>)}
      </ul>
    </div>
  );
}

export default async function Analytics() {
  await requireAdmin();
  const since = new Date(Date.now() - 30 * 86_400_000);

  const [roles, languages, vendors, listings, byStatus, byKind, revenue, recentEnquiries, aiByAgent, aiFailures, support] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
    prisma.user.groupBy({ by: ["language"], _count: { _all: true } }),
    prisma.vendor.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.listing.groupBy({ by: ["reviewStatus"], _count: { _all: true } }),
    prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.booking.groupBy({ by: ["kind"], _count: { _all: true } }),
    prisma.booking.groupBy({ by: ["currency"], where: { status: { in: ["CONFIRMED", "COMPLETED"] } }, _sum: { amountMinor: true } }),
    prisma.booking.count({ where: { createdAt: { gte: since } } }),
    prisma.aiActionLog.groupBy({ by: ["agent"], _count: { _all: true } }),
    prisma.aiActionLog.count({ where: { error: { not: null } } }),
    prisma.supportRequest.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const toRows = (arr: unknown[], key: string): [string, number][] =>
    (arr as Array<Record<string, unknown> & { _count: { _all: number } }>).map((r) => [String(r[key]).toLowerCase(), r._count._all]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Analytics</h1>
      <p className="mt-2 text-sm">Aggregated figures only. Revenue counts confirmed and completed bookings, so it stays at zero until live payments and providers are connected. Popular festivals, destination performance and satisfaction scores need event tracking and reviews, which are not built yet.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Table title="Accounts by role" rows={toRows(roles, "role")} />
        <Table title="Accounts by language preference" rows={toRows(languages, "language")} />
        <Table title="Vendors by status" rows={toRows(vendors, "status")} />
        <Table title="Listings by review status" rows={toRows(listings, "reviewStatus")} />
        <Table title="Bookings by status" rows={toRows(byStatus, "status")} />
        <Table title="Bookings and enquiries by type" rows={toRows(byKind, "kind")} />
        <Table title="Confirmed revenue" rows={revenue.map((r): [string, string] => [r.currency, formatInr(r._sum.amountMinor ?? 0)])} />
        <Table title="Activity" rows={[["Bookings and enquiries, last 30 days", recentEnquiries], ["AI actions that failed", aiFailures]]} />
        <Table title="AI actions by agent" rows={toRows(aiByAgent, "agent")} />
        <Table title="Support requests" rows={toRows(support, "status")} />
      </div>
    </section>
  );
}
