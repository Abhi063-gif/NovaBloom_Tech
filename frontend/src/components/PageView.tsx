"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getConsent } from "@/lib/consent";

/** Cookieless, anonymous page-view counter (path + day only). Skipped when the visitor chose essential-only. */
export function PageView() {
  const pathname = usePathname();
  useEffect(() => {
    if (getConsent() === "essential") return;
    void fetch("/api/public/track", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", "X-Requested-With": "novabloom" }, body: JSON.stringify({ path: pathname }) }).catch(() => undefined);
  }, [pathname]);
  return null;
}
