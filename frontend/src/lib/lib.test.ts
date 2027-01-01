import { afterEach, describe, expect, it, vi } from "vitest";
import { postJson } from "./api";
import { mapPosts, mapServiceFaqs, mapStats, toBody, type CmsContent } from "./cmsTransform";
import { analyticsAllowed, getConsent, setConsent } from "./consent";
import imageLoader from "./imageLoader";
import { faqJsonLd, pageMetadata, pageUrl, serviceJsonLd, teamJsonLd } from "./seo";

afterEach(() => { vi.restoreAllMocks(); window.localStorage.clear(); });

describe("pageMetadata", () => {
  it("builds canonical, Open Graph and Twitter tags", () => {
    const m = pageMetadata({ title: "Pricing", description: "Desc", path: "/pricing" });
    expect(m.alternates?.canonical).toBe("/pricing");
    expect(m.openGraph?.url).toContain("/pricing");
    expect(m.twitter).toMatchObject({ card: "summary_large_image" });
    expect((m.title as { absolute: string }).absolute).toBe("Pricing | NovaBloom");
    // The brand name is never written twice.
    expect((pageMetadata({ title: "About NovaBloom", description: "d", path: "/about" }).title as { absolute: string }).absolute).toBe("About NovaBloom");
  });
  it("marks noindex pages", () => {
    expect(pageMetadata({ title: "T", description: "D", path: "/x", noindex: true }).robots).toMatchObject({ index: false });
  });
  it("does not suffix the home title", () => {
    expect((pageMetadata({ title: "NovaBloom: Home", description: "D", path: "/" }).title as { absolute: string }).absolute).toBe("NovaBloom: Home");
  });
});

describe("toBody", () => {
  it("reads every article mark", () => {
    const body = toBody('Intro\nline\n\n## Key takeaways\n\n- a\n- b\n\n## Same name\n\n### Small\n\n- tick\n\n1. one\n2. two\n\n> Words\n\n> Tip: do it\n\n| A | B |\n| --- | --- |\n| 1 |  |\n\n![Alt](/x.webp "Cap")\n\n## Same name\n\n## Sources\n\n- s');
    expect(body.map((b) => b.type)).toEqual(["p", "takeaways", "h2", "h3", "list", "steps", "quote", "note", "table", "image", "h2", "sources"]);
    expect(body[0]!.text).toBe("Intro line");
    expect([body[2]!.id, body[10]!.id]).toEqual(["same-name", "same-name--2"]);
    expect(body[5]!.items).toEqual(["one", "two"]);
    expect(body[7]).toMatchObject({ label: "Tip", text: "do it" });
    expect(body[8]!.rows).toEqual([["A", "B"], ["1", ""]]);
    expect(body[9]).toMatchObject({ alt: "Alt", src: "/x.webp", caption: "Cap" });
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

describe("addresses and structured data", () => {
  it("writes page addresses the way the live site serves them", () => {
    expect(pageUrl("/")).toMatch(/[^/]\/$/);
    expect(pageUrl("/pricing")).toMatch(/\/pricing\/$/);
    expect(pageUrl("/pricing/")).toMatch(/\/pricing\/$/);
  });
  it("lists real package prices and skips plans without one", () => {
    const ld = serviceJsonLd("SEO", "D", "/services/seo-aeo", [{ name: "Starter", price: "₹5,000", period: "Per month" }, { name: "Custom", price: "On request", period: "" }]);
    expect(ld.hasOfferCatalog?.itemListElement).toHaveLength(1);
    expect(ld.hasOfferCatalog?.itemListElement[0]?.priceSpecification).toMatchObject({ price: 5000, priceCurrency: "INR", unitText: "month" });
  });
  it("splits the team into founders and employees", () => {
    const ld = teamJsonLd([{ name: "A", role: "Co-Founder & Head of SEO" }, { name: "B", role: "Developer" }]);
    expect(ld.mainEntity).toMatchObject({ founder: [{ name: "A" }], employee: [{ name: "B" }] });
  });
});

describe("content rules", () => {
  const empty: CmsContent = { services: [], packages: [], projects: [], posts: [], testimonials: [], faqs: [], stats: [], team: [], jobs: [], lists: [], settings: {} };
  it("hides the project counter until a project is published", () => {
    const stats = [{ group_name: "home", value: "auto", label: "Projects delivered" }];
    expect(mapStats({ ...empty, stats }, "home")).toEqual([]);
    expect(mapStats({ ...empty, stats, projects: [{}] }, "home")).toEqual([{ value: "1", label: "Projects delivered" }]);
  });
  it("gives each service its own questions", () => {
    const faq = (group_name: string, question: string, quick = 0) => ({ group_name, question, answer: "A", quick });
    const faqs = [faq("SEO & AEO", "seo"), faq("Pricing & contracts", "contract"), faq("Quick answers", "quick", 1)];
    expect(mapServiceFaqs({ ...empty, faqs }, "seo").map((f) => f.q)).toEqual(["seo", "contract"]);
    expect(mapServiceFaqs({ ...empty, faqs }, "custom").map((f) => f.q)).toEqual(["quick"]);
  });
  it("reads the questions typed under an article", () => {
    expect(mapPosts({ ...empty, posts: [{ slug: "a", title: "T", content: "x", faq: "Q: One?\nA: Yes.\n\nQ: Two?\nA: No." }] })[0]?.faq).toEqual([{ q: "One?", a: "Yes." }, { q: "Two?", a: "No." }]);
  });
});

describe("imageLoader", () => {
  it("uses the smaller copies only where they exist", () => {
    expect(imageLoader({ src: "/assets/team.webp", width: 640 })).toBe("/assets/640/team.webp");
    expect(imageLoader({ src: "/assets/team.webp", width: 1536 })).toBe("/assets/team.webp");
    expect(imageLoader({ src: "/api/uploads/x.webp", width: 640 })).toBe("/api/uploads/x.webp");
  });
});
