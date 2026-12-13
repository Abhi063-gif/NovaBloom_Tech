export type Consent = "all" | "essential";
const KEY = "nb_consent";

export const getConsent = (): Consent | null => {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(KEY);
  return v === "all" || v === "essential" ? v : null;
};
export const setConsent = (v: Consent) => { window.localStorage.setItem(KEY, v); window.dispatchEvent(new Event("nb-consent")); };
export const clearConsent = () => { window.localStorage.removeItem(KEY); window.dispatchEvent(new Event("nb-consent")); };
/** Analytics scripts must only be loaded when this returns true. */
export const analyticsAllowed = () => getConsent() === "all";
