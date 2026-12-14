import { TABLES, pick, type Row, type Store, type Table } from "./store.js";
import type { UploadInfo } from "./uploads.js";

export type D1BindValue = string | number | null | ArrayBuffer | ArrayBufferView;

/** Minimal structural type for Cloudflare D1Database (compatible with @cloudflare/workers-types and local mocks). */
export interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  run(): Promise<{ success?: boolean; meta?: { last_row_id?: number; changes?: number } }>;
}

export interface D1Like {
  prepare(query: string): D1Prepared;
  batch<T = unknown>(statements: D1Prepared[]): Promise<T[]>;
}

const CHUNK_SIZE = 700 * 1024;
const q = (id: string) => `"${id.replace(/"/g, "")}"`;

function bindVal(v: unknown): D1BindValue {
  if (v === undefined || v === null) return null;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "number" || typeof v === "string") return v;
  return String(v);
}

/** Store implementation backed by Cloudflare D1 (SQLite). */
export function createD1Store(db: D1Like): Store {
  return {
    async list(t) {
      const res = await db.prepare(`SELECT * FROM ${q(t)} ORDER BY id DESC`).all<Row>();
      return res.results ?? [];
    },
    async get(t, id) {
      return await db.prepare(`SELECT * FROM ${q(t)} WHERE id = ?`).bind(id).first<Row>();
    },
    async findBy(t, c, v) {
      if (c !== "id" && !(TABLES[t] as readonly string[]).includes(c)) throw new Error("bad column");
      return await db.prepare(`SELECT * FROM ${q(t)} WHERE ${q(c)} = ? LIMIT 1`).bind(bindVal(v)).first<Row>();
    },
    async create(t, d) {
      const data = pick(t, d);
      const keys = Object.keys(data);
      if (!keys.length) {
        const res = await db.prepare(`INSERT INTO ${q(t)} DEFAULT VALUES`).run();
        const id = Number(res.meta?.last_row_id ?? 0);
        return (await this.get(t, id)) as Row;
      }
      const res = await db
        .prepare(`INSERT INTO ${q(t)} (${keys.map(q).join(",")}) VALUES (${keys.map(() => "?").join(",")})`)
        .bind(...keys.map((k) => bindVal(data[k])))
        .run();
      const id = Number(res.meta?.last_row_id ?? 0);
      return (await this.get(t, id)) as Row;
    },
    async update(t, id, d) {
      const data = pick(t, d);
      const keys = Object.keys(data);
      if (keys.length) {
        await db
          .prepare(`UPDATE ${q(t)} SET ${keys.map((k) => `${q(k)} = ?`).join(",")} WHERE id = ?`)
          .bind(...keys.map((k) => bindVal(data[k])), id)
          .run();
      }
      return this.get(t, id);
    },
    async remove(t: Table, id) {
      const res = await db.prepare(`DELETE FROM ${q(t)} WHERE id = ?`).bind(id).run();
      return Number(res.meta?.changes ?? 0) > 0;
    },
    async getSettings() {
      const res = await db.prepare('SELECT "key", value FROM settings').all<{ key: string; value: string }>();
      return Object.fromEntries((res.results ?? []).map((r) => [r.key, r.value]));
    },
    async setSettings(v) {
      const entries = Object.entries(v);
      if (!entries.length) return;
      await db.batch(
        entries.map(([k, val]) =>
          db.prepare('INSERT INTO settings ("key", value) VALUES (?, ?) ON CONFLICT("key") DO UPDATE SET value = excluded.value').bind(k, val),
        ),
      );
    },
    async trackView(path) {
      await db
        .prepare("INSERT INTO page_views (day, path, views) VALUES (date('now'), ?, 1) ON CONFLICT(day, path) DO UPDATE SET views = views + 1")
        .bind(path)
        .run();
    },
    async viewStats(days) {
      const res = await db
        .prepare("SELECT day, path, views FROM page_views WHERE day >= date('now', '-' || ? || ' days')")
        .bind(Math.max(1, Math.floor(days)))
        .all<{ day: string; path: string; views: number }>();
      return res.results ?? [];
    },
  };
}

export interface BinaryUploads {
  put(name: string, data: Uint8Array): Promise<void>;
  get(name: string): Promise<Uint8Array | null>;
  list(): Promise<UploadInfo[]>;
  remove(name: string): Promise<boolean>;
}

/** Stores uploaded images (up to 5 MB) chunked inside D1 SQLite so no paid R2 bucket is required. */
export function d1Uploads(db: D1Like): BinaryUploads {
  return {
    async put(name, data) {
      const stmts: D1Prepared[] = [
        db.prepare("DELETE FROM upload_chunks WHERE name = ?").bind(name),
        db.prepare("INSERT OR REPLACE INTO uploads (name, size, created_at) VALUES (?, ?, datetime('now'))").bind(name, data.byteLength),
      ];
      for (let i = 0, idx = 0; i < data.byteLength; i += CHUNK_SIZE, idx++) {
        stmts.push(db.prepare("INSERT INTO upload_chunks (name, idx, data) VALUES (?, ?, ?)").bind(name, idx, data.slice(i, i + CHUNK_SIZE)));
      }
      await db.batch(stmts);
    },
    async get(name) {
      const res = await db.prepare("SELECT data FROM upload_chunks WHERE name = ? ORDER BY idx ASC").bind(name).all<{ data: unknown }>();
      const rows = res.results ?? [];
      if (!rows.length) return null;
      const parts = rows.map((r) => (r.data instanceof Uint8Array ? r.data : new Uint8Array(r.data as ArrayBuffer | number[])));
      const total = parts.reduce((n, p) => n + p.byteLength, 0);
      const out = new Uint8Array(total);
      let off = 0;
      for (const p of parts) {
        out.set(p, off);
        off += p.byteLength;
      }
      return out;
    },
    async list() {
      const res = await db.prepare("SELECT name, size, created_at FROM uploads").all<{ name: string; size: number; created_at: string }>();
      return (res.results ?? []).map((r) => ({ name: r.name, size: Number(r.size), uploaded_at: new Date(`${r.created_at.replace(" ", "T")}Z`).toISOString() }));
    },
    async remove(name) {
      const [, del] = (await db.batch([
        db.prepare("DELETE FROM upload_chunks WHERE name = ?").bind(name),
        db.prepare("DELETE FROM uploads WHERE name = ?").bind(name),
      ])) as [unknown, { meta?: { changes?: number } }];
      return Number(del?.meta?.changes ?? 0) > 0;
    },
  };
}

/** Fixed-window rate limiter backed by D1 so limits hold across Worker isolates. */
export async function checkD1RateLimit(db: D1Like, key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = Date.now();
  const row = await db.prepare('SELECT count, reset_at FROM rate_limits WHERE "key" = ?').bind(key).first<{ count: number; reset_at: number }>();
  if (!row || Number(row.reset_at) <= now) {
    await db
      .prepare('INSERT INTO rate_limits ("key", count, reset_at) VALUES (?, 1, ?) ON CONFLICT("key") DO UPDATE SET count = 1, reset_at = excluded.reset_at')
      .bind(key, now + windowMs)
      .run();
    return true;
  }
  if (Number(row.count) >= limit) return false;
  await db.prepare('UPDATE rate_limits SET count = count + 1 WHERE "key" = ?').bind(key).run();
  return true;
}
