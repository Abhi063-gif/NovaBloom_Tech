export type ApiResult = { ok: true } | { ok: false; error: string; fields: Record<string, string> };

export async function postJson(url: string, body: unknown): Promise<ApiResult> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "novabloom" }, body: JSON.stringify(body), signal: AbortSignal.timeout(15_000) });
    if (res.ok) return { ok: true };
    const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
    return { ok: false, error: res.status === 429 ? "Too many requests. Please try again in a minute." : (data.error ?? "Something went wrong. Please try again."), fields: data.fields ?? {} };
  } catch {
    return { ok: false, error: "We could not reach the server. Please try again.", fields: {} };
  }
}
