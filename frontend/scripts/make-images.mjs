// Makes the smaller copies of /public/assets/*.webp used by src/lib/imageLoader.ts, and the favicon. Run after changing an image: npm run images
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "public", "assets");
for (const width of [384, 640, 828, 1080]) {
  fs.mkdirSync(path.join(assets, String(width), "blog"), { recursive: true });
  for (const file of ["", "blog/"].flatMap((dir) => fs.readdirSync(path.join(assets, dir)).filter((f) => f.endsWith(".webp")).map((f) => dir + f))) {
    await sharp(path.join(assets, file)).resize({ width, withoutEnlargement: true }).webp({ quality: 72, effort: 6 }).toFile(path.join(assets, String(width), file));
  }
}

// favicon.ico: a 16, 32 and 48 px PNG in one file, from the same symbol as icon.png.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(path.join(root, "src", "app", "icon.png")).resize(s, s).png().toBuffer()));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const at = 6 + i * 16;
  head.writeUInt8(s, at);
  head.writeUInt8(s, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(pngs[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += pngs[i].length;
});
fs.writeFileSync(path.join(root, "public", "favicon.ico"), Buffer.concat([head, ...pngs]));
