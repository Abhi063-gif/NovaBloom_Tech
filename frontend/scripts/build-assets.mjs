// Converts the Figma placeholder SVG exports (../assets) into WebP/AVIF under public/assets.
// Swap the images by replacing the files in /public/assets, nothing else references the originals.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const SRC = new URL("../../assets/", import.meta.url);
const OUT = new URL("../public/assets/", import.meta.url);
const BRAND = new URL("../public/brand/", import.meta.url);
mkdirSync(OUT, { recursive: true });
mkdirSync(BRAND, { recursive: true });

const map = {
  "Asset — Hero flower (1536x864).svg": ["hero-flower", 1536],
  "Asset — Wave backdrop (1792x768).svg": ["wave-backdrop", 1792],
  "Asset — Web development cover.svg": ["service-web", 1024],
  "Asset — SEO & AEO cover.svg": ["service-seo", 1024],
  "Asset — Social media cover.svg": ["service-social", 1024],
  "Asset — Project_ Atlas Realty.svg": ["project-atlas", 1280],
  "Asset — Project_ Verde Clinic.svg": ["project-verde", 1280],
  "Asset — Project_ Nova Foods.svg": ["project-nova", 1280],
  "Asset — Team photo.svg": ["team", 1024],
};
for (const [file, [name, width]] of Object.entries(map)) {
  const buf = readFileSync(new URL(file, SRC));
  const img = sharp(buf, { density: 96 }).resize({ width, withoutEnlargement: true });
  await img.clone().webp({ quality: 92 }).toFile(new URL(`${name}.webp`, OUT).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
  await img.clone().avif({ quality: 72 }).toFile(new URL(`${name}.avif`, OUT).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
  console.log("built", name);
}
for (const v of ["horizontal-color", "horizontal-color-on-dark", "symbol-color", "symbol-color-on-dark", "stacked-color-on-dark"]) {
  copyFileSync(new URL(`svg/novabloom-logo-${v}.svg`, SRC), new URL(`${v}.svg`, BRAND));
}
copyFileSync(new URL("svg/novabloom-logo-symbol-color.svg", SRC), new URL("../src/app/icon.svg", import.meta.url));

// Open Graph / Twitter card image: hero flower + navy overlay + horizontal dark logo (1200x630).
const fsPath = (u) => decodeURIComponent(u.pathname).replace(/^\/([A-Za-z]:)/, "$1");
const logo = await sharp(readFileSync(new URL("svg/novabloom-logo-horizontal-color-on-dark.svg", SRC)), { density: 300 }).resize({ width: 520 }).png().toBuffer();
const navy = await sharp({ create: { width: 1200, height: 630, channels: 4, background: { r: 1, g: 33, b: 77, alpha: 0.55 } } }).png().toBuffer();
await sharp(fsPath(new URL("hero-flower.webp", OUT))).resize(1200, 630, { fit: "cover" })
  .composite([{ input: navy }, { input: logo, gravity: "center" }]).jpeg({ quality: 85 }).toFile(fsPath(new URL("../public/og.jpg", import.meta.url)));
console.log("built og.jpg");
