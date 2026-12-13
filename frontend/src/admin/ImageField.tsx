"use client";
import Image from "next/image";
import { useId, useState } from "react";

const LIBRARY: [string, string][] = [
  ["Hero flower", "/assets/hero-flower.webp"], ["Wave backdrop", "/assets/wave-backdrop.webp"], ["Web development cover", "/assets/service-web.webp"], ["SEO & AEO cover", "/assets/service-seo.webp"],
  ["Social media cover", "/assets/service-social.webp"], ["Project: Atlas Realty", "/assets/project-atlas.webp"], ["Project: Verde Clinic", "/assets/project-verde.webp"], ["Project: Nova Foods", "/assets/project-nova.webp"], ["Team photo", "/assets/team.webp"],
];
const ACCEPT = "image/png,image/jpeg,image/webp,image/avif,image/gif";

/** Image picker for admin forms: upload a file, choose a site image, or clear it. The chosen path is submitted under `name`. */
export function ImageField({ name, label, defaultValue, error }: { name: string; label: string; defaultValue: string; error?: string }) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setProblem("");
    if (file.size > 5 * 1024 * 1024) return setProblem("That image is over 5 MB. Choose a smaller one.");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/uploads", { method: "POST", headers: { "Content-Type": file.type, "X-Requested-With": "novabloom" }, body: file, credentials: "same-origin" });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) setProblem(data.error ?? "Upload failed. Try a PNG, JPG, WebP, AVIF or GIF.");
      else setValue(data.url);
    } catch { setProblem("Upload failed. Check your connection and try again."); }
    setBusy(false);
  };

  return (
    <fieldset className="grid gap-3">
      <legend className="field-label">{label}</legend>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-input border border-line bg-tint">
          {value ? <Image src={value} alt="" fill sizes="144px" className="object-cover" unoptimized={value.startsWith("http")} /> : <span className="flex h-full items-center justify-center t-small text-muted">No image</span>}
        </div>
        <div className="grid flex-1 gap-3">
          <div className="flex flex-wrap gap-3">
            <label htmlFor={`${id}-file`} className="btn btn-ghost cursor-pointer !min-h-10 !py-2">{busy ? "Uploading…" : value ? "Replace image" : "Upload image"}</label>
            <input id={`${id}-file`} type="file" accept={ACCEPT} className="sr-only" disabled={busy} onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
            {value && <button type="button" className="btn btn-ghost !min-h-10 !py-2" onClick={() => setValue("")}>Remove</button>}
          </div>
          <label className="block"><span className="sr-only">Or choose a site image</span>
            <select className="field" value={LIBRARY.some(([, p]) => p === value) ? value : ""} onChange={(e) => e.target.value && setValue(e.target.value)}>
              <option value="">Or choose a site image…</option>
              {LIBRARY.map(([n, p]) => <option key={p} value={p}>{n}</option>)}
            </select></label>
        </div>
      </div>
      <p className="t-small text-muted">PNG, JPG, WebP, AVIF or GIF, up to 5 MB. Wide images (3:2 or 16:9) look best.</p>
      {(problem || error) && <p role="alert" className="t-small font-semibold text-navy">{problem || error}</p>}
    </fieldset>
  );
}
