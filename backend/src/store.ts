export type Row = Record<string, unknown> & { id?: number };

export const TABLES = {
  users: ["full_name", "email", "password_hash", "role", "status", "reset_token", "reset_expires", "is_main"],
  leads: ["name", "email", "phone", "company", "service", "budget", "message", "source", "status"],
  audit_requests: ["website_url", "email", "name", "status", "score", "report", "report_token", "finished_at"],
  services: ["name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order"],
  packages: ["group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order"],
  portfolio: ["title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published"],
  faqs: ["group_name", "question", "answer", "quick", "visible", "display_order"],
  stats: ["group_name", "value", "label", "visible", "display_order"],
  team_members: ["name", "role", "photo", "visible", "display_order"],
  jobs: ["title", "details", "visible", "display_order"],
  list_items: ["group_name", "title", "text", "visible", "display_order"],
  testimonials: ["client_name", "company", "rating", "visible", "review", "avatar"],
  blog_posts: ["title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at"],
  newsletter_subscribers: ["email", "confirmed", "token", "unsub_token", "status"],
  admin_log: ["user_id", "action", "resource", "status_code", "ip"],
} as const;
export type Table = keyof typeof TABLES;

export interface Store {
  list(table: Table): Promise<Row[]>;
  get(table: Table, id: number): Promise<Row | null>;
  findBy(table: Table, column: string, value: unknown): Promise<Row | null>;
  create(table: Table, data: Row): Promise<Row>;
  update(table: Table, id: number, data: Row): Promise<Row | null>;
  remove(table: Table, id: number): Promise<boolean>;
  getSettings(): Promise<Record<string, string>>;
  setSettings(values: Record<string, string>): Promise<void>;
  trackView(path: string): Promise<void>;
  viewStats(days: number): Promise<{ day: string; path: string; views: number }[]>;
}

export function pick(table: Table, data: Row): Row {
  const allowed: readonly string[] = TABLES[table];
  return Object.fromEntries(Object.entries(data).filter(([k]) => allowed.includes(k)));
}

export function createMemoryStore(): Store {
  const data = new Map<Table, Row[]>();
  let seq = 1;
  let settings: Record<string, string> = {};
  const views = new Map<string, number>();
  const rows = (t: Table) => data.get(t) ?? (data.set(t, []), data.get(t) as Row[]);
  return {
    async list(t) { return [...rows(t)].reverse(); },
    async get(t, id) { return rows(t).find((r) => r.id === id) ?? null; },
    async findBy(t, c, v) { return rows(t).find((r) => r[c] === v) ?? null; },
    async create(t, d) { const row = { ...pick(t, d), id: seq++, created_at: new Date().toISOString() }; rows(t).push(row); return row; },
    async update(t, id, d) { const row = rows(t).find((r) => r.id === id); if (!row) return null; Object.assign(row, pick(t, d)); return row; },
    async remove(t, id) { const i = rows(t).findIndex((r) => r.id === id); if (i < 0) return false; rows(t).splice(i, 1); return true; },
    async getSettings() { return { ...settings }; },
    async setSettings(v) { settings = { ...settings, ...v }; },
    async trackView(path) { const k = `${new Date().toISOString().slice(0, 10)}|${path}`; views.set(k, (views.get(k) ?? 0) + 1); },
    async viewStats(days) {
      const min = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
      return [...views].map(([k, n]) => { const [day, path] = k.split("|") as [string, string]; return { day, path, views: n }; }).filter((r) => r.day >= min);
    },
  };
}
