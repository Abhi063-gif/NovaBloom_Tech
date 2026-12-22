import type { Row } from "./api";

type Check = { id: string; label: string; status: "pass" | "warn" | "fail"; detail: string; fix: string };
type Report = { url: string; score: number; checks: Check[]; quickWins: string[]; error?: string };

const pill = { pass: "pill-done", warn: "pill-queued", fail: "pill-failed" } as const;

export function AuditReport({ row }: { row: Row }) {
  let report: Report | null = null;
  try { report = row.report ? (JSON.parse(String(row.report)) as Report) : null; } catch { report = null; }
  if (!report) return <p className="mt-5 text-muted">No report yet. Use “Run audit” to generate one.</p>;
  if (report.error) return <p role="alert" className="mt-5 rounded-input border border-coral bg-tint px-4 py-3 text-sm font-medium text-navy">The audit could not run: {report.error}</p>;
  return (
    <div className="mt-5">
      <div className="flex items-baseline justify-between gap-4 rounded-input border border-line bg-tint/50 p-4">
        <div>
          <p className="text-4xl font-bold tabular-nums">{report.score}<span className="text-lg font-semibold text-muted"> / 100</span></p>
          <p className="t-small mt-0.5 break-all text-muted">{report.url}</p>
        </div>
      </div>
      {report.quickWins.length > 0 && (
        <>
          <h3 className="mt-6 text-base font-semibold">Top quick wins</h3>
          <ol className="t-small mt-2 list-decimal space-y-1.5 pl-5 text-navy">{report.quickWins.map((q) => <li key={q}>{q}</li>)}</ol>
        </>
      )}
      <h3 className="mt-6 text-base font-semibold">All checks</h3>
      <ul className="mt-2 divide-y divide-line border-t border-line">
        {report.checks.map((c) => (
          <li key={c.id} className="flex items-start gap-3 py-3"><span className={`pill ${pill[c.status]} shrink-0`}>{c.status}</span><span className="t-small"><strong className="font-semibold">{c.label}.</strong> <span className="text-muted">{c.detail}</span></span></li>
        ))}
      </ul>
    </div>
  );
}
