import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export default async function AdminCustomers() {
  await requireAdmin();
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true, _count: { select: { bookings: true, trips: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Customers</h1>
      <p className="mt-2 text-sm">Showing the 100 most recent accounts. Handle personal data only as needed for support and keep it confidential.</p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full bg-white text-left text-sm shadow-sm">
          <thead><tr className="border-b"><th className="p-2">Joined</th><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Role</th><th className="p-2">Bookings</th><th className="p-2">Trips</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b">
                <td className="p-2">{u.createdAt.toISOString().slice(0, 10)}</td>
                <td className="p-2">{u.name ?? "-"}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.role.toLowerCase()}</td>
                <td className="p-2">{u._count.bookings}</td>
                <td className="p-2">{u._count.trips}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
