import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedContent } from "./seedData.js";
import { createMemoryStore, TABLES, type Row, type Table } from "./store.js";

const sqlStr = (v: unknown): string => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
  if (typeof v === "boolean") return v ? "1" : "0";
  return `'${String(v).replace(/'/g, "''")}'`;
};

const store = createMemoryStore();
await seedContent(store);

const lines: string[] = [
  "-- Auto-generated starter content for Cloudflare D1 (no users/passwords).",
  "-- Run after schema.d1.sql in Cloudflare D1 Console or via wrangler d1 execute.",
  "",
];

const tables: Table[] = [
  "services", "packages", "portfolio", "blog_posts", "testimonials",
  "faqs", "stats", "team_members", "jobs", "list_items",
];

const UNIQUE_KEY: Partial<Record<Table, string>> = {
  services: "slug",
  packages: "slug",
  portfolio: "slug",
  blog_posts: "slug",
};

const NATURAL_KEYS: Partial<Record<Table, string[]>> = {
  testimonials: ["client_name"],
  faqs: ["question"],
  stats: ["group_name", "label"],
  team_members: ["name"],
  jobs: ["title"],
  list_items: ["group_name", "title"],
};

for (const table of tables) {
  const rows = (await store.list(table)).reverse();
  if (!rows.length) continue;
  const cols = TABLES[table];
  const unique = UNIQUE_KEY[table];
  const nat = NATURAL_KEYS[table];
  lines.push(`-- ${table}`);
  for (const row of rows) {
    const colList = cols.map((c) => `"${c}"`).join(", ");
    const vals = cols.map((c) => sqlStr(row[c])).join(", ");
    if (unique) {
      lines.push(`INSERT INTO "${table}" (${colList}) VALUES (${vals}) ON CONFLICT("${unique}") DO NOTHING;`);
    } else if (nat) {
      const cond = nat.map((k) => `"${k}" = ${sqlStr((row as Row)[k])}`).join(" AND ");
      lines.push(`INSERT INTO "${table}" (${colList}) SELECT ${vals} WHERE NOT EXISTS (SELECT 1 FROM "${table}" WHERE ${cond});`);
    } else {
      lines.push(`INSERT INTO "${table}" (${colList}) VALUES (${vals});`);
    }
  }
  lines.push("");
}

const settings = await store.getSettings();
if (Object.keys(settings).length) {
  lines.push("-- settings");
  for (const [k, v] of Object.entries(settings)) {
    lines.push(`INSERT INTO settings ("key", value) VALUES (${sqlStr(k)}, ${sqlStr(v)}) ON CONFLICT("key") DO NOTHING;`);
  }
  lines.push("");
}

const outPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../d1/seed.sql");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join("\n"), "utf8");
console.warn(`Wrote ${outPath}`);
