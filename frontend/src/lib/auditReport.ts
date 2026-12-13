export type AuditCheck = { id: string; label: string; status: "pass" | "warn" | "fail"; detail: string; fix: string };
export type PublicAudit = { url: string; name: string; score: number; created_at: string; report: { quickWins: string[]; checks: AuditCheck[] } };

/** Fetches a visitor's own audit report by its private token. Never cached, never indexed. */
export async function getAuditReport(token: string): Promise<PublicAudit | null> {
  if (!/^[a-f0-9]{16,64}$/.test(token)) return null;
  try {
    const res = await fetch(`${process.env.API_URL ?? "http://localhost:4000"}/api/public/audit/${token}`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    return res.ok ? ((await res.json()) as PublicAudit) : null;
  } catch {
    return null;
  }
}
