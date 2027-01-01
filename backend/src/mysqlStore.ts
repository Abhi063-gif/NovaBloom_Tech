import mysql from "mysql2/promise";
import { TABLES, pick, type Row, type Store, type Table } from "./store.js";

export function createMysqlStore(pool: mysql.Pool): Store {
  const col = (c: string) => `\`${c}\``;
  return {
    async list(t) {
      const [rows] = await pool.query(`SELECT * FROM ${col(t)} ORDER BY id DESC`);
      return rows as Row[];
    },
    async get(t, id) {
      const [rows] = await pool.query(`SELECT * FROM ${col(t)} WHERE id = ?`, [id]);
      return (rows as Row[])[0] ?? null;
    },
    async findBy(t, c, v) {
      if (c !== "id" && !(TABLES[t] as readonly string[]).includes(c)) throw new Error("bad column");
      const [rows] = await pool.query(`SELECT * FROM ${col(t)} WHERE ${col(c)} = ? LIMIT 1`, [v]);
      return (rows as Row[])[0] ?? null;
    },
    async create(t, d) {
      const data = pick(t, d);
      const keys = Object.keys(data);
      const [res] = await pool.query(
        `INSERT INTO ${col(t)} (${keys.map(col).join(",")}) VALUES (${keys.map(() => "?").join(",")})`,
        keys.map((k) => data[k]),
      );
      return (await this.get(t, (res as mysql.ResultSetHeader).insertId)) as Row;
    },
    async update(t, id, d) {
      const data = pick(t, d);
      const keys = Object.keys(data);
      if (keys.length) await pool.query(`UPDATE ${col(t)} SET ${keys.map((k) => `${col(k)} = ?`).join(",")} WHERE id = ?`, [...keys.map((k) => data[k]), id]);
      return this.get(t, id);
    },
    async remove(t: Table, id) {
      const [res] = await pool.query(`DELETE FROM ${col(t)} WHERE id = ?`, [id]);
      return (res as mysql.ResultSetHeader).affectedRows > 0;
    },
    async getSettings() {
      const [rows] = await pool.query("SELECT `key`, value FROM settings");
      return Object.fromEntries((rows as { key: string; value: string }[]).map((r) => [r.key, r.value]));
    },
    async setSettings(v) {
      for (const [k, val] of Object.entries(v)) await pool.query("INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)", [k, val]);
    },
    async trackView(path) {
      await pool.query("INSERT INTO page_views (day, path, views) VALUES (CURDATE(), ?, 1) ON DUPLICATE KEY UPDATE views = views + 1", [path]);
    },
    async viewStats(days) {
      const [rows] = await pool.query("SELECT DATE_FORMAT(day, '%Y-%m-%d') AS day, path, views FROM page_views WHERE day >= DATE_SUB(CURDATE(), INTERVAL ? DAY)", [days]);
      return rows as { day: string; path: string; views: number }[];
    },
  };
}

const ADDED_COLUMNS: [string, string, string][] = [
  ["leads", "source", "VARCHAR(190)"],
  ["audit_requests", "score", "INT NULL"],
  ["audit_requests", "report", "MEDIUMTEXT NULL"],
  ["audit_requests", "finished_at", "TIMESTAMP NULL"],
  ["users", "reset_token", "VARCHAR(100) NULL"],
  ["users", "reset_expires", "BIGINT NULL"],
  ["users", "is_main", "TINYINT(1) NOT NULL DEFAULT 0"],
  ["newsletter_subscribers", "unsub_token", "VARCHAR(64)"], ["audit_requests", "report_token", "VARCHAR(64) NULL"],
  ["blog_posts", "cover_image", "VARCHAR(255)"], ["blog_posts", "updated_at", "VARCHAR(40) NULL"], ["team_members", "photo", "VARCHAR(255)"], ["testimonials", "avatar", "VARCHAR(255)"],
  ["services", "image", "VARCHAR(255)"], ["services", "meta_title", "VARCHAR(160)"], ["services", "meta_description", "VARCHAR(320)"], ["services", "best_for", "VARCHAR(160)"],
  ["services", "timeline", "VARCHAR(80)"], ["services", "cta_title", "VARCHAR(160)"], ["services", "cta_text", "VARCHAR(255)"],
  ["portfolio", "summary", "VARCHAR(320)"], ["portfolio", "metrics", "TEXT"], ["portfolio", "quote", "TEXT"], ["portfolio", "quote_author", "VARCHAR(160)"],
];

/** Creates missing tables and adds columns introduced after the first release, so existing databases upgrade in place. */
export async function migrate(pool: mysql.Pool, schemaSql: string): Promise<void> {
  await pool.query(schemaSql);
  for (const [table, column, ddl] of ADDED_COLUMNS) {
    const [rows] = await pool.query("SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?", [table, column]);
    if (!(rows as unknown[]).length) await pool.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${ddl}`);
  }
}
