"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { budgetOptions } from "@/content/forms";
import { postJson } from "@/lib/api";
import { Button } from "./Button";
import { Field, Honeypot } from "./Field";

type State = { pending: boolean; error: string; fields: Record<string, string> };
const idle: State = { pending: false, error: "", fields: {} };

function useSubmit(endpoint: string, onDone: () => void, extra?: () => Record<string, string>) {
  const [state, setState] = useState<State>(idle);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState({ ...idle, pending: true });
    const r = await postJson(endpoint, { ...data, ...extra?.() });
    if (r.ok) onDone();
    else setState({ pending: false, error: r.error, fields: r.fields });
  };
  return { state, submit };
}

const Status = ({ error }: { error: string }) => (error ? <p role="alert" className="field-error">{error}</p> : null);

/** Where the visitor came from: ?utm_source, else the referring site, else Direct. */
function leadSource() {
  const utm = new URLSearchParams(window.location.search).get("utm_source");
  let ref = "";
  try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch { /* ignore malformed referrer */ }
  return { source: (utm || (ref && ref !== window.location.hostname ? ref : "Direct")).slice(0, 190) };
}

export function ContactForm({ services }: { services: string[] }) {
  const router = useRouter();
  const { state, submit } = useSubmit("/api/leads", () => router.push("/thank-you/contact"), leadSource);
  const f = state.fields;
  return (
    <form onSubmit={submit} className="relative grid gap-5 sm:grid-cols-2" aria-label="Contact form">
      <Field label="Name" name="name" placeholder="Your name" autoComplete="name" required error={f.name} />
      <Field label="Email" name="email" type="email" placeholder="you@company.com" autoComplete="email" required error={f.email} />
      <Field label="Phone" name="phone" type="tel" placeholder="+00 000 000 0000" autoComplete="tel" error={f.phone} />
      <Field label="Company" name="company" placeholder="Company name" autoComplete="organization" error={f.company} />
      <Field as="select" label="Service needed" name="service" error={f.service}>{services.map((o) => <option key={o}>{o}</option>)}</Field>
      <Field as="select" label="Budget range" name="budget" error={f.budget} defaultValue=""><option value="" disabled>Select range</option>{budgetOptions.map((o) => <option key={o}>{o}</option>)}</Field>
      <div className="sm:col-span-2"><Field as="textarea" label="Message" name="message" placeholder="Tell us about your project" required error={f.message} /></div>
      <Honeypot />
      <div className="sm:col-span-2">
        <Button type="submit" disabled={state.pending} className="w-full">{state.pending ? "Sending…" : "Send message"}</Button>
        <Status error={state.error} />
      </div>
    </form>
  );
}

export function AuditForm({ defaults = {} }: { defaults?: { url?: string; email?: string } }) {
  const router = useRouter();
  const { state, submit } = useSubmit("/api/audits", () => router.push("/thank-you/audit"));
  const [urlValue, setUrlValue] = useState(defaults.url ?? "");
  const [emailValue, setEmailValue] = useState(defaults.email ?? "");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const u = defaults.url ?? q.get("url") ?? "";
    const em = defaults.email ?? q.get("email") ?? "";
    async function syncDefaults() {
      if (u) setUrlValue(u);
      if (em) setEmailValue(em);
    }
    void syncDefaults();
  }, [defaults.url, defaults.email]);
  const f = state.fields;
  return (
    <form onSubmit={submit} className="relative grid gap-5" aria-label="Free audit request">
      <Field label="Website URL" name="website_url" type="url" placeholder="https://yourwebsite.com" value={urlValue} onChange={(e) => setUrlValue(e.target.value)} required error={f.website_url} />
      <Field label="Email" name="email" type="email" placeholder="you@company.com" value={emailValue} onChange={(e) => setEmailValue(e.target.value)} autoComplete="email" required error={f.email} />
      <Field label="Your name" name="name" placeholder="Your name" autoComplete="name" required error={f.name} />
      <Honeypot />
      <div>
        <Button type="submit" disabled={state.pending} className="w-full">{state.pending ? "Starting your audit…" : "Get my free audit"}</Button>
        <Status error={state.error} />
      </div>
      <p className="text-[0.8125rem] leading-6 text-muted">Free. Delivered to your inbox within minutes. Protected by spam and rate-limit checks.</p>
    </form>
  );
}

export function NewsletterForm({ dark, button = "Subscribe", children }: { dark?: boolean; button?: string; children?: ReactNode }) {
  const [done, setDone] = useState(false);
  const { state, submit } = useSubmit("/api/subscribers", () => setDone(true));
  if (done) return <p role="status" className={`t-small ${dark ? "text-line" : "text-muted"}`}>Thanks! Check your inbox to confirm your subscription.</p>;
  return (
    <form onSubmit={submit} className="relative" aria-label="Newsletter signup">
      <div className={`flex items-center gap-1 rounded-pill border p-1.5 ${dark ? "border-blue bg-bg/5" : "border-line bg-bg"}`}>
        <label htmlFor="nl-email" className="sr-only">Your email</label>
        <input id="nl-email" name="email" type="email" required placeholder="Your email" autoComplete="email" aria-invalid={state.fields.email ? true : undefined} className={`min-w-0 flex-1 bg-transparent py-2 pl-[1.125rem] pr-1 text-[0.9375rem] placeholder:text-sky ${dark ? "text-bg" : "text-navy"}`} />
        <Button type="submit" disabled={state.pending} className="!min-h-10 shrink-0 !px-5">{button}</Button>
      </div>
      <Honeypot />
      {state.fields.email && <p role="alert" className="field-error">{state.fields.email}</p>}
      <Status error={state.error} />
      {children}
    </form>
  );
}
