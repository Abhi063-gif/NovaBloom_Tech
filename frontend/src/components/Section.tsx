import Image from "next/image";
import type { ReactNode } from "react";

type Tone = "bg" | "tint" | "navy";
type Props = { tone?: Tone; image?: string; overlay?: string; id?: string; children: ReactNode; className?: string; label?: string; priority?: boolean };

export function Backdrop({ src, priority, overlay = "bg-navy/60" }: { src: string; priority?: boolean; overlay?: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -inset-y-[8%] inset-x-0" data-parallax>
        <Image src={src} alt="" fill sizes="100vw" className="object-cover" priority={priority} fetchPriority={priority ? "high" : undefined} loading={priority ? undefined : "lazy"} />
      </div>
      <div className={`absolute inset-0 ${overlay}`} />
    </div>
  );
}

export function Section({ tone = "bg", image, overlay, id, children, className = "", label, priority }: Props) {
  const dark = tone === "navy";
  const bg = tone === "tint" ? "bg-tint" : tone === "navy" ? "bg-navy" : "bg-bg";
  return (
    <section id={id} aria-label={label} className={`relative overflow-hidden section-y ${bg} ${dark ? "on-dark text-bg" : "text-navy"} ${className}`}>
      {image && <Backdrop src={image} priority={priority} overlay={overlay ?? (tone === "tint" ? "bg-tint/90" : undefined)} />}
      <div className="container-nb relative">{children}</div>
    </section>
  );
}
