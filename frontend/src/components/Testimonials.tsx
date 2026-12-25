"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Review } from "./ReviewCard";

/** One review at a time; the next one fades in every 4s. Hover, focus or reduced motion pauses it; dots jump to any review. */
export function Testimonials({ items }: { items: Review[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 4000);
    return () => clearInterval(t);
  }, [paused, items.length]);
  if (!items.length) return null;
  return (
    <figure className="mx-auto max-w-4xl text-center" data-reveal onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <p className="font-serif text-[6rem] font-bold leading-[0.8] text-coral max-md:text-[4.5rem]" aria-hidden="true">“</p>
      {/* All reviews share one grid cell so the height never jumps; only the current one is visible. */}
      <div className="mt-12 grid max-md:mt-4" aria-live={paused ? "polite" : "off"}>
        {items.map((r, n) => (
          <div key={r.name} aria-hidden={n !== i} className={`col-start-1 row-start-1 transition-opacity duration-500 ${n === i ? "visible opacity-100" : "invisible opacity-0"}`}>
            <blockquote className="t-quote-lg text-bg">{r.quote}</blockquote>
            <figcaption className="mt-8 flex items-center justify-center gap-4 text-left">
              {r.avatar ? <span className="relative block size-[52px] overflow-hidden rounded-pill"><Image src={r.avatar} alt="" fill sizes="52px" className="object-cover" /></span> : <span className="block size-[52px] rounded-pill bg-sky" aria-hidden="true" />}
              <span><span className="block text-lg font-semibold text-bg">{r.name}</span><span className="t-small text-bg/80">{r.role}</span></span>
            </figcaption>
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2.5" role="group" aria-label="Choose testimonial">
          {items.map((x, n) => <button key={x.name} type="button" aria-label={`Show review ${n + 1} of ${items.length}`} aria-current={n === i} onClick={() => setI(n)} className={`relative h-2 cursor-pointer rounded-pill before:absolute before:-inset-x-1 before:-inset-y-2 transition-[width,background-color] duration-300 ${n === i ? "w-7 bg-coral" : "w-2 bg-sky/50 hover:bg-sky"}`} />)}
        </div>
      )}
    </figure>
  );
}
