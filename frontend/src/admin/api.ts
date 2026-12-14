export type Row = Record<string, unknown> & { id: number };
export type Me = { id: number; full_name: string; email: string; role: "admin" | "editor" | "viewer"; is_main?: number | boolean };

export class ApiError extends Error {
  constructor(message: string, public status: number, public fields: Record<string, string> = {}) { super(message); }
}

export async function adminFetch<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  // A stalled server must end in a clear error, not a screen that waits forever.
  const res = await fetch(`/api${path}`, {
    method: init.method ?? "GET",
    headers: { "Content-Type": "application/json", "X-Requested-With": "novabloom" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    credentials: "same-origin",
    signal: AbortSignal.timeout(20_000),
  }).catch(() => { throw new ApiError("The server took too long to respond. Please try again.", 0); });
  const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> } & T;
  if (!res.ok) throw new ApiError(data.error ?? "Request failed", res.status, data.fields);
  return data;
}
