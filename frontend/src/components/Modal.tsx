"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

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
    <div className={`fixed inset-0 z-80 flex bg-navy/60 p-0 ${drawer ? "items-end justify-end sm:items-stretch" : "items-end justify-center sm:items-center sm:p-6"}`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={labelledBy} className={`w-full overflow-y-auto bg-bg p-6 shadow-soft outline-none sm:p-8 ${drawer ? "max-h-[90vh] max-w-md rounded-t-panel sm:max-h-none sm:rounded-l-panel sm:rounded-tr-none" : "max-h-[90vh] max-w-xl rounded-t-panel sm:rounded-panel"}`}>
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <h2 id={labelledBy} className="text-xl font-semibold leading-7 text-navy">{title}</h2>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="-mr-1.5 -mt-1 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-pill text-muted transition-colors hover:bg-tint hover:text-navy">
            <Icon name="close" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
