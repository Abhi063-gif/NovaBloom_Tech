"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { ApiError, adminFetch } from "@/admin/api";

export default function ForgotPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await adminFetch("/auth/forgot", { method: "POST", body: { email: new FormData(e.currentTarget).get("email") } }); setSent(true); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not send the email. Please try again."); } finally { setBusy(false); }
  };
  return (
    <main data-admin className="flex min-h-screen items-center justify-center bg-tint px-4 py-12">
      <div className="w-full max-w-md rounded-panel border border-line bg-bg p-8 shadow-soft sm:p-10">
        <Image src="/brand/horizontal-color.svg" alt="NovaBloom" width={164} height={28} className="h-7 w-auto" priority />
        <h1 className="mt-8 text-3xl font-bold">Reset your password</h1>
        {sent ? <p role="status" className="mt-4 text-muted">If that email belongs to an account, a reset link is on its way. It works for one hour.</p> : (
          <form onSubmit={submit} className="mt-8 grid gap-5" aria-label="Request password reset">
            <Field label="Email" name="email" type="email" autoComplete="username" required />
            {error && <p role="alert" className="field-error">{error}</p>}
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Sending…" : "Email me a reset link"}</Button>
          </form>
        )}
        <p className="t-small mt-6"><Link href="/admin/login" className="font-semibold text-blue underline">Back to sign in</Link></p>
      </div>
    </main>
  );
}
