import Link from "next/link";

export default function AdminHome() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-3xl">Admin Dashboard</h1>
      <ul className="mt-6 space-y-2 text-sm">
        <li><Link href="/admin/festivals" className="underline">Manage festival calendar</Link></li>
        <li>Vendors, bookings, payments and analytics arrive in Phase 9.</li>
      </ul>
    </section>
  );
}
