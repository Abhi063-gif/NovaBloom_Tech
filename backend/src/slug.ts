import type { Row, Store, Table } from "./store.js";

const RESERVED = ["category", "live-shell"];
export const slugify = (t: string) => t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90).replace(/-+$/, "");

/** Case studies and articles live at their slug, so whatever is typed becomes a working, unused web address. */
export async function withPageSlug(store: Store, table: Table, data: Row, id?: number): Promise<Row> {
  if (table !== "portfolio" && table !== "blog_posts") return data;
  if (id !== undefined && data.slug === undefined) return data;
  const base = slugify(String(data.slug ?? "")) || slugify(String(data.title ?? "")) || "page";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const taken = RESERVED.includes(slug) ? true : await store.findBy(table, "slug", slug);
    if (!taken || (taken !== true && Number(taken.id) === id)) return { ...data, slug };
  }
}
