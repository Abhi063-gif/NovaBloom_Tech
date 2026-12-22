"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { ApiError, adminFetch } from "@/admin/api";
import { useMe } from "@/admin/AdminShell";

const fields = [["site_name", "Site name"], ["tagline", "Tagline"], ["public_email", "Public email"], ["phone", "Phone"], ["whatsapp", "WhatsApp number"], ["booking_link", "Booking link"]] as const;
const toggles = [
  ["notify_leads", "Email me when a new lead arrives"], ["notify_audits", "Email me when an audit is requested"],
  ["auto_reply", "Send visitors an automatic reply after the contact form"], ["maintenance_mode", "Maintenance mode: show a “back soon” page on the public website"],
] as const;

export default function SettingsPage() {
  const me = useMe();
  const [values, setValues] = useState<Record<string, string> | null>(null);
  const [mailOk, setMailOk] = useState<boolean | null>(null);
  const [mailMsg, setMailMsg] = useState("");
  const [testingMail, setTestingMail] = useState(false);
  const [msg, setMsg] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState<Record<string, string>>({});
  useEffect(() => {
    void adminFetch<Record<string, string>>("/admin/settings").then(setValues).catch(() => setValues({}));
    void adminFetch<{ mailConfigured: boolean }>("/admin/stats").then((s) => setMailOk(s.mailConfigured)).catch(() => setMailOk(null));
  }, []);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body: Record<string, string> = {};
    for (const [k] of fields) body[k] = String(fd.get(k) ?? "");
    for (const [k] of toggles) body[k] = fd.get(k) ? "1" : "0";
    try { await adminFetch("/admin/settings", { method: "PUT", body }); setMsg("Settings saved. Public pages update on next load."); } catch (err) { setMsg(err instanceof Error ? err.message : "Could not save."); }
  };
  const changePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setPwMsg(""); setPwErr({});
    try { await adminFetch("/auth/password", { method: "POST", body: { current: fd.get("current"), next: fd.get("next") } }); setPwMsg("Password updated."); form.reset(); }
    catch (err) { if (err instanceof ApiError) { setPwErr(err.fields); setPwMsg(Object.keys(err.fields).length ? "" : err.message); } }
  };

  const sendTestMail = async () => {
    setTestingMail(true); setMailMsg("");
    try {
      const r = await adminFetch<{ ok: boolean; to: string }>("/admin/mail/test", { method: "POST" });
      setMailMsg(`Test email sent to ${r.to}.`);
    } catch (err) {
      setMailMsg(err instanceof Error ? err.message : "Failed to send test email.");
    } finally {
      setTestingMail(false);
    }
  };

  if (!values) return <p className="text-muted" role="status">Loading…</p>;
  const readOnly = me.role !== "admin";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">Settings</h1>
        {readOnly && <span className="rounded-pill bg-tint px-3 py-1 text-xs font-semibold text-blue">Read-only · change password below</span>}
      </div>
      <p className="t-small mt-1.5 text-muted">Manage site details, notification preferences, mail delivery checks, and your account password.</p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
        <form onSubmit={save} className="card p-6! sm:p-8!" aria-label="Site and contact details">
          <h2 className="text-lg font-semibold">Site & contact details</h2>
          <fieldset disabled={readOnly} className="mt-5 grid gap-4 sm:grid-cols-2">
            {fields.map(([k, l]) => <Field key={k} label={l} name={k} defaultValue={values[k] ?? ""} />)}
          </fieldset>

          <h2 className="mt-8 border-t border-line pt-6 text-lg font-semibold">Notifications & site status</h2>
          <fieldset disabled={readOnly} className="mt-4 grid gap-3">
            {toggles.map(([k, l]) => (
              <label key={k} className="flex cursor-pointer items-center gap-3 rounded-input border border-line bg-tint/40 px-4 py-3 text-[0.9375rem] transition-colors hover:border-sky">
                <input type="checkbox" name={k} defaultChecked={k === "maintenance_mode" ? values[k] === "1" : values[k] !== "0"} className="size-4.5 shrink-0 accent-blue" />
                <span>{l}</span>
              </label>
            ))}
          </fieldset>

          {!readOnly && (
            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-5">
              <Button type="submit" className="min-h-10! px-5! text-sm!">Save settings</Button>
              {msg && <p role="status" className="t-small font-semibold text-navy">{msg}</p>}
            </div>
          )}
        </form>

        <div className="space-y-6">
          <section className="card p-6! sm:p-8!" aria-label="Email delivery">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Email delivery</h2>
              {mailOk !== null && (
                <span className={`pill ${mailOk ? "pill-active" : "pill-hidden"}`}>{mailOk ? "Configured" : "Not configured"}</span>
              )}
            </div>
            <p className="t-small mt-3 text-muted">
              {mailOk === null
                ? "Checking server mail configuration…"
                : mailOk
                  ? "Email sending is configured on the server via Worker secrets and environment variables."
                  : "Email sending is not configured on the server yet. Add your mail API key or SMTP credentials in Cloudflare Worker settings."}
            </p>
            <p className="t-small mt-2 text-muted">Passwords and API keys belong in server secrets, never inside the CMS.</p>
            {!readOnly && mailOk && (
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
                <Button variant="ghost" className="min-h-10! px-5! text-sm!" onClick={() => void sendTestMail()} disabled={testingMail}>
                  {testingMail ? "Sending test…" : "Send test email"}
                </Button>
                {mailMsg && <p role="status" className="t-small font-semibold text-navy">{mailMsg}</p>}
              </div>
            )}
          </section>

          <form onSubmit={changePassword} className="card p-6! sm:p-8!" aria-label="Change password">
            <h2 className="text-lg font-semibold">Change your password</h2>
            <div className="mt-5 grid gap-4">
              <Field label="Current password" name="current" type="password" autoComplete="current-password" required error={pwErr.current} />
              <Field label="New password (10+ characters)" name="next" type="password" autoComplete="new-password" required minLength={10} error={pwErr.next} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-5">
              <Button type="submit" className="min-h-10! px-5! text-sm!">Update password</Button>
              {pwMsg && <p role="status" className="t-small font-semibold text-navy">{pwMsg}</p>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
