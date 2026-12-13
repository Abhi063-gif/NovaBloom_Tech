import crypto from "node:crypto";
import type mysql from "mysql2/promise";
import fs from "node:fs";
import path from "node:path";

/** Image types accepted from the admin. SVG is refused on purpose: it can carry scripts. */
const TYPES: { ext: string; mime: string; match: (b: Buffer) => boolean }[] = [
  { ext: "png", mime: "image/png", match: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: "jpg", mime: "image/jpeg", match: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "webp", mime: "image/webp", match: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
  { ext: "gif", mime: "image/gif", match: (b) => b.subarray(0, 4).toString() === "GIF8" },
  { ext: "avif", mime: "image/avif", match: (b) => b.subarray(4, 8).toString() === "ftyp" && /avif|avis/.test(b.subarray(8, 16).toString()) },
];

export const UPLOAD_MIME = TYPES.map((t) => t.mime);
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const UPLOAD_NAME = /^[a-f0-9]{24}\.(png|jpg|webp|gif|avif)$/;

export type UploadInfo = { name: string; size: number; uploaded_at: string };
/** Where uploaded images live: a folder (local dev, tests) or the database (hosts with no persistent disk). */
export type Uploads = { put(name: string, data: Buffer): Promise<void>; get(name: string): Promise<Buffer | null>; list(): Promise<UploadInfo[]>; remove(name: string): Promise<boolean> };

/** Checks the file's real signature (not the header the browser sent) and stores it under a random name. */
export async function saveImage(uploads: Uploads, data: Buffer): Promise<{ url: string } | null> {
  const type = TYPES.find((t) => t.match(data));
  if (!type || data.length === 0 || data.length > MAX_UPLOAD_BYTES) return null;
  const name = `${crypto.randomBytes(12).toString("hex")}.${type.ext}`;
  await uploads.put(name, data);
  return { url: `/api/uploads/${name}` };
}

export function folderUploads(dir: string): Uploads {
  const file = (name: string) => path.join(dir, name);
  return {
    async put(name, data) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file(name), data); },
    async get(name) { return UPLOAD_NAME.test(name) && fs.existsSync(file(name)) ? fs.readFileSync(file(name)) : null; },
    async list() {
      if (!fs.existsSync(dir)) return [];
      return fs.readdirSync(dir).filter((n) => UPLOAD_NAME.test(n)).map((name) => { const st = fs.statSync(file(name)); return { name, size: st.size, uploaded_at: st.mtime.toISOString() }; });
    },
    async remove(name) { if (!UPLOAD_NAME.test(name) || !fs.existsSync(file(name))) return false; fs.unlinkSync(file(name)); return true; },
  };
}

export function dbUploads(pool: mysql.Pool): Uploads {
  return {
    async put(name, data) { await pool.query("INSERT INTO uploads (name, data) VALUES (?, ?)", [name, data]); },
    async get(name) { const [rows] = await pool.query("SELECT data FROM uploads WHERE name = ?", [name]); return (rows as { data: Buffer }[])[0]?.data ?? null; },
    async list() {
      const [rows] = await pool.query("SELECT name, LENGTH(data) AS size, created_at FROM uploads");
      return (rows as { name: string; size: number; created_at: Date }[]).map((r) => ({ name: r.name, size: Number(r.size), uploaded_at: new Date(r.created_at).toISOString() }));
    },
    async remove(name) { const [r] = await pool.query("DELETE FROM uploads WHERE name = ?", [name]); return (r as { affectedRows: number }).affectedRows > 0; },
  };
}

export const mimeFor = (name: string) => TYPES.find((t) => name.endsWith(`.${t.ext}`))?.mime ?? "application/octet-stream";
