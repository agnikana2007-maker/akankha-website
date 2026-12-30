import Link from "next/link";
import { filterOptions, resolveRange, searchFestivals, Access, Certainty } from "@/lib/festivals/search";

type Params = Record<string, string | undefined>;

const ACCESS_LABEL: Record<string, string> = {
  PUBLIC: "Public event",
  INVITATION_ONLY: "Invitation only",
  PERMISSION_REQUIRED: "Permission required",
};

function clean(v?: string) {
  const t = v?.trim();
  return t ? t : undefined;
}

function Filters({ p, states, categories }: { p: Params; states: string[]; categories: string[] }) {
  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-4">
      <label className="text-sm">State
        <select name="state" defaultValue={p.state ?? ""} className="mt-1 w-full rounded border p-2">
          <option value="">Any</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <label className="text-sm">Category
        <select name="category" defaultValue={p.category ?? ""} className="mt-1 w-full rounded border p-2">
          <option value="">Any</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label className="text-sm">Access
        <select name="access" defaultValue={p.access ?? ""} className="mt-1 w-full rounded border p-2">
          <option value="">Any</option>
          <option value="PUBLIC">Public event</option>
          <option value="INVITATION_ONLY">Invitation only</option>
          <option value="PERMISSION_REQUIRED">Permission required</option>
        </select>
      </label>
      <label className="text-sm">Date certainty
        <select name="certainty" defaultValue={p.certainty ?? ""} className="mt-1 w-full rounded border p-2">
          <option value="">Any</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="ESTIMATED">Estimated</option>
        </select>
      </label>
    </div>
  );
}

export default async function Festivals({ searchParams }: { searchParams: Params }) {
  const p = searchParams;
  const { states, categories } = await filterOptions();
  const range = resolveRange(p);
  const error = range && "error" in range ? range.error : null;

  const results =
    range && !("error" in range)
      ? await searchFestivals({
          ...range,
          destination: p.mode === "destination" ? clean(p.destination) : undefined,
          state: clean(p.state),
          category: clean(p.category),
          access: (clean(p.access) as Access | undefined),
          certainty: (clean(p.certainty) as Certainty | undefined),
        })
      : null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-3xl">Discover Festivals</h1>
      <p className="mt-2 text-sm">Dates marked Estimated come from calendar publishers and should be confirmed before you book. Invitation-only events and private ceremonies cannot be guaranteed.</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <form method="get" className="rounded-lg bg-white p-5 shadow-sm">
          <input type="hidden" name="mode" value="destination" />
          <h2 className="font-serif text-xl text-maroon-600">I know where I am going</h2>
          <div className="mt-3 space-y-3">
            <label className="block text-sm">Destination
              <input name="destination" defaultValue={p.mode === "destination" ? p.destination : ""} maxLength={80} placeholder="Kolkata, Kerala, Puri..." className="mt-1 w-full rounded border p-2" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm">Arrival
                <input type="date" name="from" required defaultValue={p.mode === "destination" ? p.from : ""} className="mt-1 w-full rounded border p-2" />
              </label>
              <label className="text-sm">Departure
                <input type="date" name="to" required defaultValue={p.mode === "destination" ? p.to : ""} className="mt-1 w-full rounded border p-2" />
              </label>
            </div>
          </div>
          <Filters p={p} states={states} categories={categories} />
          <button className="mt-4 rounded bg-forest-800 px-4 py-2 text-sand-50">Find festivals</button>
        </form>

        <form method="get" className="rounded-lg bg-white p-5 shadow-sm">
          <input type="hidden" name="mode" value="india" />
          <h2 className="font-serif text-xl text-maroon-600">Show me festivals across India</h2>
          <div className="mt-3 space-y-3">
            <label className="block text-sm">Travel month
              <input type="month" name="month" defaultValue={p.mode === "india" ? p.month : ""} className="mt-1 w-full rounded border p-2" />
            </label>
            <p className="text-xs">Or choose an arrival date and length of stay:</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm">Arrival
                <input type="date" name="from" defaultValue={p.mode === "india" ? p.from : ""} className="mt-1 w-full rounded border p-2" />
              </label>
              <label className="text-sm">Days
                <input type="number" name="days" min={1} max={60} defaultValue={p.mode === "india" ? p.days ?? "14" : "14"} className="mt-1 w-full rounded border p-2" />
              </label>
            </div>
          </div>
          <Filters p={p} states={states} categories={categories} />
          <button className="mt-4 rounded bg-forest-800 px-4 py-2 text-sand-50">Find festivals</button>
        </form>
      </div>

      {error && <p role="alert" className="mt-6 text-sm text-maroon-600">{error}</p>}

      {results && (
        <div className="mt-8">
          <h2 className="font-serif text-2xl">{results.length} {results.length === 1 ? "festival" : "festivals"} found</h2>
          {results.length === 0 && <p className="mt-3 text-sm">Our verified calendar has no matching entries for this search yet. The calendar is still growing, so try wider dates or fewer filters.</p>}
          <ul className="mt-4 space-y-4">
            {results.map((f) => (
              <li key={f.id} className="rounded-lg bg-white p-5 shadow-sm">
                <h3 className="font-serif text-xl">{f.name}</h3>
                <p className="text-sm">{f.state}, {f.startDate.toISOString().slice(0, 10)}{f.endDate.toISOString().slice(0, 10) !== f.startDate.toISOString().slice(0, 10) ? ` to ${f.endDate.toISOString().slice(0, 10)}` : ""}</p>
                <p className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="rounded bg-sand-100 px-2 py-0.5">{f.certainty === "CONFIRMED" ? "Confirmed date" : "Estimated date"}</span>
                  <span className="rounded bg-sand-100 px-2 py-0.5">{ACCESS_LABEL[f.access]}</span>
                  {f.category && <span className="rounded bg-sand-100 px-2 py-0.5">{f.category}</span>}
                </p>
                {f.significance && <p className="mt-3 text-sm">{f.significance}</p>}
                <p className="mt-3 flex gap-4 text-sm">
                  <Link href="/planner" className="underline">Plan a trip around this</Link>
                  {f.sourceUrl && <a href={f.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Source</a>}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
