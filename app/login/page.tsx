"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: f.get("email"),
      password: f.get("password"),
      redirect: false,
    });
    setBusy(false);
    if (res?.error) setError("Incorrect email or password.");
    else window.location.href = "/dashboard";
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-3xl">Log in</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block text-sm">Email
          <input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded border p-2" />
        </label>
        <label className="block text-sm">Password
          <input name="password" type="password" required minLength={8} autoComplete="current-password" className="mt-1 w-full rounded border p-2" />
        </label>
        {error && <p role="alert" className="text-sm text-maroon-600">{error}</p>}
        <button disabled={busy} className="w-full rounded bg-forest-800 py-2 text-sand-50">{busy ? "Signing in..." : "Log in"}</button>
      </form>
      <p className="mt-4 text-sm">New here? <Link href="/register" className="underline">Create an account</Link></p>
    </section>
  );
}
