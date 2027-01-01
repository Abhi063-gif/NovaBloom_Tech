"use client";
import { useState } from "react";
import { Button } from "@/components/Button";
import { adminFetch, type Row } from "./api";

const FIELDS: [string, string][] = [["email", "Email"], ["phone", "Phone"], ["company", "Company"], ["service", "Service"], ["budget", "Budget"], ["source", "Source"]];

/** Writes and sends the answer to one enquiry. It goes out from the site's own mailbox, so no mail app is needed on this computer. */
function ReplyForm({ lead, onSent, onCancel }: { lead: Row; onSent: (lead: Row) => void; onCancel: () => void }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const send = async (form: FormData) => {
    setSending(true); setError("");
    try {
      onSent(await adminFetch<Row>(`/admin/leads/${lead.id}/reply`, { method: "POST", body: { subject: form.get("subject"), message: form.get("message") } }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The email could not be sent.");
      setSending(false);
    }
  };
  return (
    <form className="mt-5 rounded-card border border-line p-5" aria-label="Reply by email" onSubmit={(e) => { e.preventDefault(); void send(new FormData(e.currentTarget)); }}>
      <p className="t-small text-muted">From <strong className="text-navy">admin@novabloomtech.in</strong> to <strong className="break-all text-navy">{String(lead.email)}</strong></p>
      <label className="field-label mt-4" htmlFor="reply-subject">Subject</label>
      <input id="reply-subject" name="subject" className="field" required maxLength={190} defaultValue="Re: your NovaBloom enquiry" />
      <label className="field-label mt-4" htmlFor="reply-message">Your reply</label>
      <textarea id="reply-message" name="message" className="field" rows={8} required maxLength={8000} defaultValue={`Hi ${String(lead.name)},\n\n`} />
      {error && <p role="alert" className="field-error">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="submit" className="min-h-10! px-5! text-sm!" disabled={sending}>{sending ? "Sending…" : "Send reply"}</Button>
        <Button variant="ghost" className="min-h-10! px-5! text-sm!" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

/** Everything about one lead, with one-tap actions to reply and to move it along the pipeline. */
export function LeadDetail({ lead, onStatus, onReplied, busy, readOnly = false }: { lead: Row; onStatus: (s: string) => void; onReplied: (lead: Row) => void; busy: boolean; readOnly?: boolean }) {
  const [replying, setReplying] = useState(false);
  const [sent, setSent] = useState(false);
  const status = String(lead.status);
  return (
    <div className="mt-4">
      <p className="flex flex-wrap items-center gap-2.5"><span className={`pill pill-${status}`}>{status}</span> <span className="t-small text-muted">Received {new Date(String(lead.created_at)).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span></p>
      <dl className="mt-5 divide-y divide-line border-y border-line">
        {FIELDS.filter(([k]) => lead[k]).map(([k, l]) => <div key={k} className="flex justify-between gap-6 py-3"><dt className="t-small text-muted">{l}</dt><dd className="text-right font-semibold break-all">{String(lead[k])}</dd></div>)}
      </dl>
      <h3 className="mt-6 text-base font-semibold">Message</h3>
      <p className="mt-2 whitespace-pre-wrap rounded-input border border-line bg-tint/50 p-4 text-[0.9375rem]">{String(lead.message || "No message.")}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {!readOnly && !replying && <Button className="min-h-10! px-5! text-sm!" onClick={() => { setSent(false); setReplying(true); }}>Reply by email</Button>}
        {lead.phone ? <a className="btn btn-ghost min-h-10! px-5! text-sm!" href={`tel:${String(lead.phone)}`}>Call</a> : null}
      </div>
      {sent && <p role="status" className="t-small mt-3 font-semibold text-blue">Reply sent to {String(lead.email)}. A copy is in the admin@novabloomtech.in inbox.</p>}
      {replying && <ReplyForm lead={lead} onCancel={() => setReplying(false)} onSent={(l) => { setReplying(false); setSent(true); onReplied(l); }} />}
      {!readOnly && (
        <>
          <h3 className="mt-7 text-base font-semibold">Move to</h3>
          <div className="mt-2.5 flex flex-wrap gap-2">{["new", "contacted", "won", "lost"].map((s) => <button key={s} type="button" className="chip min-h-9! px-3.5! text-xs! capitalize" aria-pressed={status === s} disabled={busy || status === s} onClick={() => onStatus(s)}>{s}</button>)}</div>
        </>
      )}
    </div>
  );
}
