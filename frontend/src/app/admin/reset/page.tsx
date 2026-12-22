"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { ApiError, adminFetch } from "@/admin/api";

export default function ResetPage() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    setBusy(true); setError(""); setFields({});
    try { await adminFetch("/auth/reset", { method: "POST", body: { token, password: new FormData(e.currentTarget).get("password") } }); setDone(true); }
    catch (err) { if (err instanceof ApiError) { setFields(err.fields); setError(Object.keys(err.fields).length ? "" : err.message); } else setError("Could not reset the password. Please try again."); }
    finally { setBusy(false); }
  };
  return (
    <main data-admin className="flex min-h-screen items-center justify-center bg-tint px-4 py-12">
      <div className="w-full max-w-md rounded-panel border border-line bg-bg p-8 shadow-soft sm:p-10">
        <Image src="/brand/horizontal-color.svg" alt="NovaBloom" width={164} height={28} className="h-7 w-auto" priority />
        <h1 className="mt-8 text-3xl font-bold">Choose a new password</h1>
        <p className="mt-2 text-muted">Set a strong password of at least 10 characters.</p>
        {done ? <p role="status" className="mt-6 rounded-input border border-line bg-tint p-4 text-sm font-medium text-navy">Your password is updated. You can now <Link href="/admin/login" className="font-semibold text-blue underline">sign in</Link>.</p> : (
          <form onSubmit={submit} className="mt-8 grid gap-5" aria-label="Set a new password">
            <Field label="New password (10+ characters)" name="password" type="password" autoComplete="new-password" required minLength={10} error={fields.password} />
            {error && <p role="alert" className="rounded-input border border-coral bg-tint px-4 py-3 text-sm font-medium text-navy">{error}</p>}
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Saving…" : "Set new password"}</Button>
          </form>
        )}
        <p className="t-small mt-6"><Link href="/admin/login" className="font-semibold text-blue hover:text-navy">Back to sign in</Link></p>
      </div>
    </main>
  );
}
