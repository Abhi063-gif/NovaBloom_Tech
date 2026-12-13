"use client";
import { useId, useState } from "react";
import type { FaqItem } from "@/content/faq";
import { Icon } from "./Icon";

export function Faq({ items, openAll, list, defaultOpen }: { items: FaqItem[]; openAll?: boolean; list?: boolean; defaultOpen?: number }) {
  const [open, setOpen] = useState<number | null>(defaultOpen ?? null);
  const [closed, setClosed] = useState<number[]>([]);
  const base = useId();
  return (
    <div className={`mx-auto ${list ? "" : "space-y-3"} ${openAll || list ? "max-w-[51.25rem]" : "max-w-3xl"}`} data-stagger>
      {items.map((it, i) => {
        const isOpen = openAll ? !closed.includes(i) : open === i;
        return (
          <div key={it.q} className={list ? `transition-colors ${isOpen ? "rounded-card bg-tint px-5" : "border-b border-line"}` : `rounded-card border border-line transition-colors ${isOpen && !openAll ? "bg-tint" : "bg-bg"}`}>
            <h3 className="m-0">
              <button type="button" aria-expanded={isOpen} aria-controls={`${base}-${i}`} id={`${base}-btn-${i}`} onClick={() => (openAll ? setClosed(isOpen ? [...closed, i] : closed.filter((c) => c !== i)) : setOpen(isOpen ? null : i))} className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-card text-left text-navy ${list ? "py-[1.3125rem]" : "px-6 py-5"}`}>
                <span>{it.q}</span>
                <Icon name={isOpen && !openAll ? "minus" : "plus"} size={openAll ? 16 : 24} className="shrink-0 text-coral" />
              </button>
            </h3>
            <div id={`${base}-${i}`} role="region" aria-labelledby={`${base}-btn-${i}`} className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden"><p className={`text-muted ${list ? "pb-5" : "t-small px-6 pb-5"}`}>{it.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
