import { img } from "@/content/site";

const sized = new Set<string>(Object.values(img));

/**
 * The static export has no image server, so the smaller copies in /public/assets/<width>/ are made by `npm run images`.
 * Logos, uploads and the largest size use the original file.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return (sized.has(src) || src.startsWith("/assets/blog/")) && width < 1536 ? src.replace("/assets/", `/assets/${width}/`) : src;
}
