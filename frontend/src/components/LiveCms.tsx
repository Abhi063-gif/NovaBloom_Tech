"use client";
import { usePathname } from "next/navigation";
import { createContext, startTransition, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { CmsContent } from "@/lib/cmsTransform";

const CmsContext = createContext<CmsContent | null>(null);

/** Fetches live CMS data from /api/public/content so admin edits appear immediately even on statically exported sites. */
export function LiveCmsProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [content, setContent] = useState<CmsContent | null>(null);
  const lastFetch = useRef(0);

  useEffect(() => {
    let alive = true;
    const load = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastFetch.current < 3000) return;
      lastFetch.current = now;
      try {
        const res = await fetch("/api/public/content", { cache: "no-store", signal: AbortSignal.timeout(6000) });
        if (!res.ok || !alive) return;
        const json = (await res.json()) as CmsContent;
        if (!alive || !json || !Array.isArray(json.services)) return;
        // Low priority: redrawing the page with fresh content must not block a tap or scroll.
        startTransition(() => setContent(json));
      } catch {
        // Keep build-time content if offline or API is unavailable.
      }
    };
    void load(true);
    const onFocus = () => void load(false);
    window.addEventListener("focus", onFocus);
    return () => {
      alive = false;
      window.removeEventListener("focus", onFocus);
    };
  }, [pathname]);

  // Tell the motion layer only once the fresh content is really on the page.
  useEffect(() => {
    if (content) window.dispatchEvent(new Event("nb-cms-updated"));
  }, [content]);

  return <CmsContext.Provider value={content}>{children}</CmsContext.Provider>;
}

export const useLiveCms = (): CmsContent | null => useContext(CmsContext);
