"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { ApiError, adminFetch } from "@/admin/api";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true); setError("");
    try { await adminFetch("/auth/login", { method: "POST", body: { email: fd.get("email"), password: fd.get("password") } }); router.replace("/admin"); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not sign in. Please try again."); setBusy(false); }
  };
  return (
    <main data-admin className="flex min-h-screen items-center justify-center bg-tint px-4 py-12">
      <div className="w-full max-w-md rounded-panel border border-line bg-bg p-8 shadow-soft sm:p-10">
        <Image src="/brand/horizontal-color.svg" alt="NovaBloom" width={164} height={28} className="h-7 w-auto" priority />
        <h1 className="mt-8 text-3xl font-bold">Admin sign in</h1>
        <p className="mt-2 text-muted">Manage leads, services, projects and reviews.</p>
        <form onSubmit={submit} className="mt-8 grid gap-5" aria-label="Admin sign in">
          <Field label="Email" name="email" type="email" placeholder="you@novabloomtech.in" autoComplete="username" required />
          <Field label="Password" name="password" type="password" autoComplete="current-password" required />
          {error && <p role="alert" className="rounded-input border border-coral bg-tint px-4 py-3 text-sm font-medium text-navy">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
        </form>
        <p className="t-small mt-6"><Link href="/admin/forgot" className="font-semibold text-blue hover:text-navy">Forgot your password?</Link></p>
      </div>
    </main>
  );
}
