"use client";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { ARTICLE_IMAGE } from "@/lib/cmsTransform";
import { ACCEPT, uploadImage } from "./ImageField";

const split = (text: string) => text.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
const photo = (alt: string, src: string, caption = "") => `![${alt.replace(/[[\]\n]/g, "")}](${src}${caption ? ` "${caption.replace(/"/g, "”").replace(/\n/g, " ")}"` : ""})`;
const snippet = (b: string) => { const t = b.replace(/^[#>\-|\s]+/, "").replace(/\*\*|\]\([^)]*\)|\[/g, "").replace(/\s+/g, " "); return t.length > 60 ? `${t.slice(0, 60)}…` : t; };

/** The article text with its photos: upload one or many, describe each one and choose the paragraph or heading it follows. */
export function ArticleField({ name, label, defaultValue, error }: { name: string; label: string; defaultValue: string; error?: string }) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const cursor = useRef<number | null>(null);

  const blocks = split(value);
  const photos = blocks.flatMap((b, i) => { const m = ARTICLE_IMAGE.exec(b); return m ? [{ at: i, alt: m[1] ?? "", src: m[2] ?? "", caption: m[3] ?? "" }] : []; });
  const isPhoto = (i: number) => photos.some((p) => p.at === i);
  const save = (next: string[]) => setValue(next.join("\n\n"));
  const change = (at: number, block: string) => save(blocks.map((b, i) => (i === at ? block : b)));
  /** Moves a photo to just after the block `after` (-1 is the start), behind any photos already there. */
  const move = (at: number, after: number) => {
    let to = after + 1;
    while (to < blocks.length && isPhoto(to) && to !== at) to += 1;
    const next = [...blocks];
    const [item = ""] = next.splice(at, 1);
    next.splice(to > at ? to - 1 : to, 0, item);
    save(next);
  };
  const placedAfter = (at: number) => { let i = at - 1; while (i >= 0 && isPhoto(i)) i -= 1; return i; };

  const add = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true); setProblem("");
    const added: string[] = [], failed: string[] = [];
    for (const f of files) {
      try { added.push(photo("", await uploadImage(f))); } catch (e) { failed.push(`${f.name}: ${e instanceof Error ? e.message : "Upload failed."}`); }
    }
    // New photos follow the block the cursor was last in, or go to the end.
    setValue((now) => {
      const at = cursor.current === null ? split(now).length : split(now.slice(0, cursor.current)).length;
      const next = split(now);
      next.splice(at, 0, ...added);
      return next.join("\n\n");
    });
    cursor.current = null;
    setProblem(failed.join(" "));
    setBusy(false);
  };

  return (
    <div className="grid gap-4">
      <div>
        <label htmlFor={`f-${name}`} className="field-label">{label}</label>
        <textarea id={`f-${name}`} name={name} rows={12} className="field" value={value} aria-invalid={error ? true : undefined} aria-describedby={`${id}-help`}
          onChange={(e) => { setValue(e.target.value); cursor.current = e.target.selectionStart; }} onSelect={(e) => { cursor.current = e.currentTarget.selectionStart; }} />
        <p id={`${id}-help`} className="t-small mt-2 text-muted">Leave an empty line between blocks. ## heading, ### smaller heading, - list, 1. steps, &gt; quote, &gt; Tip: box, **bold**, [link](/page), | table | cells |. “## Key takeaways” and “## Sources” get their own box.</p>
        {error && <p role="alert" className="field-error">{error}</p>}
      </div>
      <fieldset className="grid gap-4 rounded-input border border-line bg-tint/35 p-4">
        <legend className="field-label mb-0! px-1">Photos in the article</legend>
        <div>
          <label htmlFor={`${id}-files`} className="btn btn-ghost min-h-10! cursor-pointer px-4! py-2! text-sm!">{busy ? "Uploading…" : "Add photos"}</label>
          <input id={`${id}-files`} type="file" multiple accept={ACCEPT} className="sr-only" disabled={busy} onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ""; }} />
          <p className="t-small mt-3 text-muted">Choose one or several, up to 5 MB each. Wide photos look best. They go where your cursor is in the text, and you can move them below.</p>
        </div>
        {problem && <p role="alert" className="rounded-input border border-coral bg-bg px-3 py-2 text-sm font-medium text-navy">{problem}</p>}
        {photos.length > 0 && (
          <ol className="grid gap-4">
            {photos.map((p, n) => (
              <li key={n} aria-label={`Photo ${n + 1}`} className="grid gap-3 rounded-input border border-line bg-bg p-4 sm:grid-cols-[9rem_1fr]">
                <div>
                  <div className="relative h-24 w-36 overflow-hidden rounded-input border border-line"><Image src={p.src} alt="" fill sizes="144px" className="object-cover" unoptimized /></div>
                  <button type="button" className="mt-2 cursor-pointer text-sm font-semibold text-blue underline underline-offset-4" onClick={() => save(blocks.filter((_, i) => i !== p.at))}>Remove</button>
                </div>
                <div className="grid gap-3">
                  <label><span className="t-small text-muted">What the photo shows</span><input className="field min-h-10! py-2!" value={p.alt} onChange={(e) => change(p.at, photo(e.target.value, p.src, p.caption))} /></label>
                  <label><span className="t-small text-muted">Caption (optional)</span><input className="field min-h-10! py-2!" value={p.caption} onChange={(e) => change(p.at, photo(p.alt, p.src, e.target.value))} /></label>
                  <label><span className="t-small text-muted">Show after</span>
                    <select className="field min-h-10! py-2!" value={placedAfter(p.at)} onChange={(e) => move(p.at, Number(e.target.value))}>
                      <option value={-1}>Start of the article</option>
                      {blocks.map((b, i) => (isPhoto(i) ? null : <option key={i} value={i}>{b.startsWith("#") ? `Heading: ${snippet(b)}` : snippet(b)}</option>))}
                    </select></label>
                </div>
              </li>
            ))}
          </ol>
        )}
      </fieldset>
    </div>
  );
}
