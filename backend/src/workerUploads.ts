import type { BinaryUploads } from "./d1Store.js";
import { randomHex } from "./workerCrypto.js";

const ascii = (b: Uint8Array, start: number, end: number) =>
  String.fromCharCode(...b.subarray(start, end));

const TYPES: { ext: string; mime: string; match: (b: Uint8Array) => boolean }[] = [
  { ext: "png", mime: "image/png", match: (b) => b.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v) },
  { ext: "jpg", mime: "image/jpeg", match: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "webp", mime: "image/webp", match: (b) => b.length >= 12 && ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP" },
  { ext: "gif", mime: "image/gif", match: (b) => b.length >= 4 && ascii(b, 0, 4) === "GIF8" },
  { ext: "avif", mime: "image/avif", match: (b) => b.length >= 12 && ascii(b, 4, 8) === "ftyp" && /avif|avis/.test(ascii(b, 8, 16)) },
];

export const WORKER_UPLOAD_MIME = TYPES.map((t) => t.mime);
export const WORKER_MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const WORKER_UPLOAD_NAME = /^[a-f0-9]{24}\.(png|jpg|webp|gif|avif)$/;

export const workerMimeFor = (name: string) =>
  TYPES.find((t) => name.endsWith(`.${t.ext}`))?.mime ?? "application/octet-stream";

export async function saveWorkerImage(uploads: BinaryUploads, data: Uint8Array): Promise<{ url: string } | null> {
  const type = TYPES.find((t) => t.match(data));
  if (!type || data.byteLength === 0 || data.byteLength > WORKER_MAX_UPLOAD_BYTES) return null;
  const name = `${randomHex(12)}.${type.ext}`;
  await uploads.put(name, data);
  return { url: `/api/uploads/${name}` };
}
