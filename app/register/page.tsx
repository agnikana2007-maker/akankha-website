"use client";
import { useState } from "react";
import Link from "next/link";

export default function Register() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.get("name"),
        email: f.get("email"),
        password: f.get("password"),
        consent: f.get("consent") === "on",
      }),
    });
    setBusy(false);
    if (res.ok) window.location.href = "/login";
    else setMsg((await res.json()).error ?? "Registration failed.");
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-3xl">Create your account</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block text-sm">Full name
          <input name="name" required maxLength={100} autoComplete="name" className="mt-1 w-full rounded border p-2" />
        </label>
        <label className="block text-sm">Email
          <input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded border p-2" />
        </label>
        <label className="block text-sm">Password (8+ characters)
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className="mt-1 w-full rounded border p-2" />
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input name="consent" type="checkbox" required className="mt-1" />
          <span>I agree to the processing of my personal data to plan and manage my trips.</span>
        </label>
        {msg && <p role="alert" className="text-sm text-maroon-600">{msg}</p>}
        <button disabled={busy} className="w-full rounded bg-forest-800 py-2 text-sand-50">{busy ? "Creating..." : "Register"}</button>
      </form>
      <p className="mt-4 text-sm">Already registered? <Link href="/login" className="underline">Log in</Link></p>
    </section>
  );
}
