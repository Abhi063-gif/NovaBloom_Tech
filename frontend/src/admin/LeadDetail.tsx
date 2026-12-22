"use client";
import type { Row } from "./api";

const FIELDS: [string, string][] = [["email", "Email"], ["phone", "Phone"], ["company", "Company"], ["service", "Service"], ["budget", "Budget"], ["source", "Source"]];

/** Everything about one lead, with one-tap actions to reply and to move it along the pipeline. */
export function LeadDetail({ lead, onStatus, busy, readOnly = false }: { lead: Row; onStatus: (s: string) => void; busy: boolean; readOnly?: boolean }) {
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
        <a className="btn btn-primary min-h-10! px-5! text-sm!" href={`mailto:${String(lead.email)}?subject=${encodeURIComponent("Re: your NovaBloom enquiry")}`}>Reply by email</a>
        {lead.phone ? <a className="btn btn-ghost min-h-10! px-5! text-sm!" href={`tel:${String(lead.phone)}`}>Call</a> : null}
      </div>
      {!readOnly && (
        <>
          <h3 className="mt-7 text-base font-semibold">Move to</h3>
          <div className="mt-2.5 flex flex-wrap gap-2">{["new", "contacted", "won", "lost"].map((s) => <button key={s} type="button" className="chip min-h-9! px-3.5! text-xs! capitalize" aria-pressed={status === s} disabled={busy || status === s} onClick={() => onStatus(s)}>{s}</button>)}</div>
        </>
      )}
    </div>
  );
}
