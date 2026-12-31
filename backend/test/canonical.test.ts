import { describe, expect, it } from "vitest";
import { canonicalRedirect, permanentSlash } from "../src/canonical.js";

const SITE = "https://site.example";

describe("canonicalRedirect", () => {
  it.each([
    ["http://site.example/pricing/?a=1", "https://site.example/pricing/?a=1"],
    ["https://www.site.example/", "https://site.example/"],
    ["http://www.site.example/blog/", "https://site.example/blog/"],
  ])("sends %s to %s in one permanent step", (from, to) => {
    const res = canonicalRedirect(new Request(from), SITE);
    expect(res?.status).toBe(301);
    expect(res?.headers.get("location")).toBe(to);
  });
  it("keeps the method of a form post", () => {
    expect(canonicalRedirect(new Request("http://site.example/api/leads", { method: "POST" }), SITE)?.status).toBe(308);
  });
  it("leaves the real address, other hosts and local development alone", () => {
    for (const url of ["https://site.example/", "https://app.workers.dev/", "http://localhost:8787/"]) expect(canonicalRedirect(new Request(url), SITE)).toBeNull();
    expect(canonicalRedirect(new Request("http://site.example/"))).toBeNull();
  });
});

describe("permanentSlash", () => {
  const redirect = (location: string) => new Response(null, { status: 307, headers: { location } });
  it("makes the missing-slash redirect permanent and keeps the query", () => {
    const res = permanentSlash(redirect("/about/"), new URL(`${SITE}/about?ref=x`));
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("/about/?ref=x");
  });
  it("does not touch other responses or redirects", () => {
    expect(permanentSlash(redirect("/"), new URL(`${SITE}/index.html`)).status).toBe(307);
    expect(permanentSlash(redirect("https://other.example/about/"), new URL(`${SITE}/about`)).status).toBe(307);
    expect(permanentSlash(new Response("ok"), new URL(`${SITE}/about/`)).status).toBe(200);
  });
});
