import { afterEach, describe, expect, it, vi } from "vitest";
import { postJson } from "./api";
import { mapStats, type CmsContent } from "./cmsTransform";
import { analyticsAllowed, getConsent, setConsent } from "./consent";
import { faqJsonLd, pageMetadata } from "./seo";

afterEach(() => { vi.restoreAllMocks(); window.localStorage.clear(); });

describe("pageMetadata", () => {
  it("builds canonical, Open Graph and Twitter tags", () => {
    const m = pageMetadata({ title: "Pricing", description: "Desc", path: "/pricing" });
    expect(m.alternates?.canonical).toBe("/pricing");
    expect(m.openGraph?.url).toContain("/pricing");
    expect(m.twitter).toMatchObject({ card: "summary_large_image" });
    expect((m.title as { absolute: string }).absolute).toBe("Pricing | NovaBloom");
  });
  it("marks noindex pages", () => {
    expect(pageMetadata({ title: "T", description: "D", path: "/x", noindex: true }).robots).toMatchObject({ index: false });
  });
  it("does not suffix the home title", () => {
    expect((pageMetadata({ title: "NovaBloom: Home", description: "D", path: "/" }).title as { absolute: string }).absolute).toBe("NovaBloom: Home");
  });
});

describe("faqJsonLd", () => {
  it("skips unanswered TODO items", () => {
    const ld = faqJsonLd([{ q: "A?", a: "Yes" }, { q: "B?", a: "TODO(copy)" }]);
    expect(ld.mainEntity).toHaveLength(1);
  });
});

describe("consent", () => {
  it("stores the choice and gates analytics", () => {
    expect(getConsent()).toBeNull();
    expect(analyticsAllowed()).toBe(false);
    setConsent("essential");
    expect(analyticsAllowed()).toBe(false);
    setConsent("all");
    expect(analyticsAllowed()).toBe(true);
  });
});

describe("postJson", () => {
  it("sends the CSRF header and returns ok", async () => {
    const f = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 201 }));
    expect(await postJson("/api/leads", { a: 1 })).toEqual({ ok: true });
    expect((f.mock.calls[0]?.[1]?.headers as Record<string, string>)["X-Requested-With"]).toBe("novabloom");
  });
  it("maps validation errors to fields", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ error: "Bad", fields: { email: "Invalid" } }), { status: 422 }));
    expect(await postJson("/x", {})).toEqual({ ok: false, error: "Bad", fields: { email: "Invalid" } });
  });
  it("handles rate limits and network failure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("{}", { status: 429 })).mockRejectedValueOnce(new Error("down"));
    expect((await postJson("/x", {}) as { error: string }).error).toMatch(/Too many/);
    expect((await postJson("/x", {}) as { error: string }).error).toMatch(/could not reach/i);
  });
});

describe("mapStats", () => {
  it("leaves out stats that are still zero and keeps real numbers", () => {
    const values = ["auto", "0", "0%", "0.0x", "10", "0.8s", "+212%", "#1"];
    const data = { stats: values.map((value) => ({ group_name: "home", value, label: value })), projects: [{}, {}] } as unknown as CmsContent;
    expect(mapStats(data, "home").map((x) => x.value)).toEqual(["2", "10", "0.8s", "+212%", "#1"]);
  });
});
