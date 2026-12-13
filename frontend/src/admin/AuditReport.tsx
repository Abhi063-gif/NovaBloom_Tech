import type { Row } from "./api";

type Check = { id: string; label: string; status: "pass" | "warn" | "fail"; detail: string; fix: string };
type Report = { url: string; score: number; checks: Check[]; quickWins: string[]; error?: string };

const pill = { pass: "pill-done", warn: "pill-queued", fail: "pill-failed" } as const;

export function AuditReport({ row }: { row: Row }) {
  let report: Report | null = null;
  try { report = row.report ? (JSON.parse(String(row.report)) as Report) : null; } catch { report = null; }
  if (!report) return <p className="mt-4 text-muted">No report yet. Use “Run audit” to generate one.</p>;
  if (report.error) return <p role="alert" className="field-error mt-4">The audit could not run: {report.error}</p>;
  return (
    <div className="mt-4">
      <p className="text-5xl font-bold">{report.score}<span className="text-xl text-muted"> / 100</span></p>
      <p className="t-small text-muted">{report.url}</p>
      {report.quickWins.length > 0 && (<><h3 className="mt-6 text-base font-semibold">Top quick wins</h3><ol className="t-small mt-2 list-decimal space-y-1 pl-5">{report.quickWins.map((q) => <li key={q}>{q}</li>)}</ol></>)}
      <h3 className="mt-6 text-base font-semibold">All checks</h3>
      <ul className="mt-2 divide-y divide-line">
        {report.checks.map((c) => (
          <li key={c.id} className="flex items-start gap-3 py-2"><span className={`pill ${pill[c.status]} shrink-0`}>{c.status}</span><span className="t-small"><strong className="font-semibold">{c.label}.</strong> <span className="text-muted">{c.detail}</span></span></li>
        ))}
      </ul>
    </div>
  );
}
