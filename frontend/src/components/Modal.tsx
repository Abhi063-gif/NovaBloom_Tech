"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Scrim = navy at 60%, 20px radius card; bottom sheet on mobile. Esc / click outside closes. */
export function Modal({ title, onClose, children, labelledBy = "modal-title", drawer }: { title: string; onClose: () => void; children: ReactNode; labelledBy?: string; drawer?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); prev?.focus(); };
  }, [onClose]);
  return (
    <div className={`fixed inset-0 z-[80] flex bg-navy/60 p-0 ${drawer ? "items-end justify-end sm:items-stretch" : "items-end justify-center sm:items-center sm:p-6"}`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={labelledBy} className={`w-full overflow-y-auto bg-bg p-6 shadow-soft sm:p-8 ${drawer ? "max-h-[90vh] max-w-md rounded-t-[24px] sm:max-h-none sm:rounded-l-panel sm:rounded-tr-none" : "max-h-[90vh] max-w-xl rounded-t-[24px] sm:rounded-panel"}`}>
        <h2 id={labelledBy} className="text-xl font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
