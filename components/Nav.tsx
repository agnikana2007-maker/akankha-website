import Link from "next/link";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";

const links = [
  ["Explore India", "/explore"],
  ["Discover Festivals", "/festivals"],
  ["Crafts", "/crafts"],
  ["Wear the Culture", "/wear"],
  ["Marketplace", "/marketplace"],
  ["Stays", "/stays"],
  ["Packages", "/packages"],
  ["AI Trip Planner", "/planner"],
  ["Support", "/support"],
] as const;

export default async function Nav() {
  const session = await auth();
  const unread = session?.user?.id ? await prisma.notification.count({ where: { userId: session.user.id, readAt: null } }) : 0;
  const role = session?.user?.role;

  return (
    <header className="bg-forest-900 text-sand-50">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="font-serif text-xl text-saffron-400">Akankha</Link>
        <ul className="flex flex-wrap gap-4 text-sm">
          {links.map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="hover:text-saffron-400">{label}</Link>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex flex-wrap items-center gap-3 text-sm">
          {session?.user ? (
            <>
              {role === "ADMIN" && <Link href="/admin" className="hover:text-saffron-400">Admin</Link>}
              {(role === "VENDOR" || role === "ADMIN") ? <Link href="/vendor" className="hover:text-saffron-400">Vendor</Link> : <Link href="/become-a-vendor" className="hover:text-saffron-400">Sell with us</Link>}
              <Link href="/notifications" className="hover:text-saffron-400">Notifications{unread > 0 ? ` (${unread})` : ""}</Link>
              <Link href="/bookings" className="hover:text-saffron-400">My Bookings</Link>
              <Link href="/dashboard" className="hover:text-saffron-400">Dashboard</Link>
              <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
                <button className="rounded border border-saffron-400 px-3 py-1">Sign out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-saffron-400">Log in</Link>
              <Link href="/register" className="rounded bg-saffron-500 px-3 py-1 text-forest-900">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
