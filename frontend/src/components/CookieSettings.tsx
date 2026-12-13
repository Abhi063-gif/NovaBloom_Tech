"use client";
import { clearConsent } from "@/lib/consent";

/** Re-opens the cookie banner so a visitor can change their choice at any time. */
export function CookieSettings() {
  return <button type="button" onClick={clearConsent} className="t-small text-sky hover:text-bg">Cookie settings</button>;
}
