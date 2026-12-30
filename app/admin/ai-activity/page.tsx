import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export default async function AiActivity({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  await requireAdmin();
  const failedOnly = searchParams.failed === "1";
  const logs = await prisma.aiActionLog.findMany({
    where: failedOnly ? { error: { not: null } } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">AI activity</h1>
      <p className="mt-2 text-sm">{failedOnly ? <Link href="/admin/ai-activity" className="underline">Show all actions</Link> : <Link href="/admin/ai-activity?failed=1" className="underline">Show failures only</Link>}</p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full bg-white text-left text-sm shadow-sm">
          <thead><tr className="border-b"><th className="p-2">Time (UTC)</th><th className="p-2">Agent</th><th className="p-2">Action</th><th className="p-2">User</th><th className="p-2">Result</th></tr></thead>
          <tbody>
            {logs.length === 0 && <tr><td className="p-2" colSpan={5}>Nothing logged.</td></tr>}
            {logs.map((l) => (
              <tr key={l.id} className="border-b align-top">
                <td className="p-2">{l.createdAt.toISOString().slice(0, 19).replace("T", " ")}</td>
                <td className="p-2">{l.agent}</td>
                <td className="p-2">{l.action}</td>
                <td className="p-2">{l.userId ? l.userId.slice(0, 8) : "-"}</td>
                <td className="p-2">{l.error ? <span className="text-maroon-600">{l.error}</span> : "OK"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
