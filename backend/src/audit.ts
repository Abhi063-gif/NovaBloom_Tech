import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";

export type Check = { id: string; label: string; status: "pass" | "warn" | "fail"; detail: string; weight: number; fix: string };
export type AuditReport = { url: string; score: number; checks: Check[]; quickWins: string[]; ms: number; bytes: number };
export type FetchResult = { status: number; body: string; headers: Record<string, string>; ms: number; finalUrl: string };
export type Fetcher = (url: string) => Promise<FetchResult>;

const blocked = new net.BlockList();
for (const [a, p] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4]] as const) blocked.addSubnet(a, p, "ipv4");
for (const [a, p] of [["::", 128], ["::1", 128], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]] as const) blocked.addSubnet(a, p, "ipv6");

export function isPublicAddress(addr: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(addr);
  const ip = mapped?.[1] ?? addr;
  const v = net.isIP(ip);
  return v !== 0 && !blocked.check(ip, v === 4 ? "ipv4" : "ipv6");
}

/** Fetches a URL for auditing. Refuses private/internal addresses (SSRF), re-validating on every redirect and at connect time. */
export function createSafeFetcher(opts: { allowPrivate?: boolean } = {}): Fetcher {
  const lookup = ((host: string, o: dns.LookupOptions, cb: (e: Error | null, a: string | dns.LookupAddress[], f?: number) => void) => {
    dns.lookup(host, { ...o, all: true }, (err, addrs) => {
      if (err) return cb(err, "", 4);
      const list = (addrs as dns.LookupAddress[]).filter((a) => opts.allowPrivate || isPublicAddress(a.address));
      if (!list.length) return cb(new Error("Address not allowed"), "", 4);
      if (o.all) return cb(null, list);
      cb(null, list[0]?.address ?? "", list[0]?.family);
    });
  }) as unknown as net.LookupFunction;

  const once = (url: URL) => new Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }>((resolve, reject) => {
    const mod = url.protocol === "https:" ? https : http;
    const req = mod.request(url, { method: "GET", lookup, timeout: 8000, headers: { "User-Agent": "NovaBloomAuditBot/1.0 (+site audit)", Accept: "text/html,*/*;q=0.5" } }, (res) => {
      let size = 0;
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => { size += c.length; if (size > 1_500_000) { req.destroy(new Error("Page too large")); return; } chunks.push(c); });
      res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("timeout", () => req.destroy(new Error("Timed out")));
    req.on("error", reject);
    req.end();
  });

  return async (input) => {
    let url = new URL(input);
    const start = Date.now();
    for (let hop = 0; hop < 5; hop++) {
      if (!/^https?:$/.test(url.protocol)) throw new Error("Only http and https URLs are allowed");
      if (url.port && !["80", "443"].includes(url.port) && !opts.allowPrivate) throw new Error("Port not allowed");
      const literal = url.hostname.replace(/^\[|\]$/g, "");
      if (net.isIP(literal) && !opts.allowPrivate && !isPublicAddress(literal)) throw new Error("Address not allowed");
      const r = await once(url);
      if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.location) { url = new URL(r.headers.location, url); continue; }
      const headers = Object.fromEntries(Object.entries(r.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : (v ?? "")]));
      return { status: r.status, body: r.body, headers, ms: Date.now() - start, finalUrl: url.toString() };
    }
    throw new Error("Too many redirects");
  };
}

const attr = (tag: string, name: string) => new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1];
const metaContent = (html: string, key: string, by: "name" | "property" = "name") => {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) if (attr(m[0], by)?.toLowerCase() === key) return attr(m[0], "content")?.trim();
  return undefined;
};
const text = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

type Rule = Omit<Check, "status" | "detail"> & { eval: () => { status: Check["status"]; detail: string } };

export async function runAudit(input: string, fetcher: Fetcher): Promise<AuditReport> {
  const page = await fetcher(input);
  const html = page.body;
  const origin = new URL(page.finalUrl).origin;
  const probe = async (path: string) => { try { const r = await fetcher(`${origin}${path}`); return r.status === 200 && r.body.length > 0; } catch { return false; } };
  const [hasRobots, hasSitemap] = await Promise.all([probe("/robots.txt"), probe("/sitemap.xml")]);

  const title = text(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");
  const desc = metaContent(html, "description") ?? "";
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h2 = [...html.matchAll(/<h2\b[^>]*>/gi)].length;
  const questionHeadings = [...html.matchAll(/<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>/gi)].filter((m) => text(m[1] ?? "").endsWith("?")).length;
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)];
  const withAlt = imgs.filter((m) => (attr(m[0], "alt") ?? "").trim().length > 0 || /alt\s*=\s*["']\s*["']/i.test(m[0])).length;
  const ld = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1] ?? "");
  const ldTypes = ld.join(" ");
  const robotsMeta = (metaContent(html, "robots") ?? "").toLowerCase();
  const bytes = Buffer.byteLength(html);
  const R = (c: boolean, w = false): Check["status"] => (c ? "pass" : w ? "warn" : "fail");

  const rules: Rule[] = [
    { id: "https", label: "Secure connection (HTTPS)", weight: 8, fix: "Serve the whole site over HTTPS and redirect http to https.", eval: () => ({ status: R(page.finalUrl.startsWith("https:")), detail: page.finalUrl.startsWith("https:") ? "Page is served over HTTPS." : "Page is not served over HTTPS." }) },
    { id: "status", label: "Page loads successfully", weight: 4, fix: "Make sure the page returns HTTP 200.", eval: () => ({ status: R(page.status === 200), detail: `HTTP status ${page.status}.` }) },
    { id: "title", label: "Page title", weight: 9, fix: "Write a unique title of 10–60 characters that contains your main keyword.", eval: () => ({ status: !title ? "fail" : title.length >= 10 && title.length <= 60 ? "pass" : "warn", detail: title ? `${title.length} characters: “${title.slice(0, 80)}”.` : "No <title> found." }) },
    { id: "description", label: "Meta description", weight: 9, fix: "Add a meta description of 70–160 characters that sells the click.", eval: () => ({ status: !desc ? "fail" : desc.length >= 70 && desc.length <= 160 ? "pass" : "warn", detail: desc ? `${desc.length} characters.` : "No meta description found." }) },
    { id: "h1", label: "One main heading (H1)", weight: 7, fix: "Use exactly one H1 that states what the page is about.", eval: () => ({ status: R(h1.length === 1, h1.length > 1), detail: `${h1.length} H1 heading(s) found.` }) },
    { id: "h2", label: "Sub-headings (H2)", weight: 3, fix: "Break content into sections with H2 headings.", eval: () => ({ status: R(h2 > 0), detail: `${h2} H2 heading(s) found.` }) },
    { id: "alt", label: "Image alt text", weight: 6, fix: "Add descriptive alt text to every meaningful image.", eval: () => ({ status: imgs.length === 0 ? "pass" : withAlt / imgs.length >= 0.9 ? "pass" : withAlt / imgs.length >= 0.5 ? "warn" : "fail", detail: imgs.length ? `${withAlt} of ${imgs.length} images have alt text.` : "No images found." }) },
    { id: "canonical", label: "Canonical URL", weight: 5, fix: "Add <link rel=\"canonical\"> pointing at the preferred URL.", eval: () => ({ status: R(/<link[^>]+rel=["']canonical["']/i.test(html)), detail: /rel=["']canonical["']/i.test(html) ? "Canonical tag present." : "No canonical tag." }) },
    { id: "viewport", label: "Mobile viewport", weight: 5, fix: "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.", eval: () => ({ status: R(Boolean(metaContent(html, "viewport"))), detail: metaContent(html, "viewport") ? "Viewport tag present." : "No viewport tag." }) },
    { id: "lang", label: "Page language", weight: 3, fix: "Set the lang attribute on <html>.", eval: () => ({ status: R(/<html[^>]+lang=/i.test(html)), detail: /<html[^>]+lang=/i.test(html) ? "lang attribute present." : "No lang attribute." }) },
    { id: "og", label: "Social sharing tags (Open Graph)", weight: 5, fix: "Add og:title, og:description and og:image tags.", eval: () => { const n = ["og:title", "og:description", "og:image"].filter((k) => metaContent(html, k, "property")).length; return { status: n === 3 ? "pass" : n > 0 ? "warn" : "fail", detail: `${n} of 3 core Open Graph tags found.` }; } },
    { id: "jsonld", label: "Structured data (JSON-LD)", weight: 7, fix: "Add JSON-LD schema (Organization, Service, FAQPage, Article).", eval: () => ({ status: R(ld.length > 0), detail: ld.length ? `${ld.length} JSON-LD block(s) found.` : "No JSON-LD found." }) },
    { id: "aeo-schema", label: "AI-answer schema (FAQ / Organization)", weight: 5, fix: "Add FAQPage or Organization schema so AI answers can quote you.", eval: () => ({ status: R(/FAQPage|Organization|HowTo|Article/.test(ldTypes), false), detail: /FAQPage|Organization|HowTo|Article/.test(ldTypes) ? "Answer-friendly schema types found." : "No FAQ, HowTo, Article or Organization schema." }) },
    { id: "aeo-questions", label: "Question-style headings (AEO)", weight: 4, fix: "Add headings phrased as questions, each followed by a short direct answer.", eval: () => ({ status: R(questionHeadings > 0, false), detail: `${questionHeadings} question-style heading(s).` }) },
    { id: "indexable", label: "Allowed to be indexed", weight: 6, fix: "Remove the noindex directive if this page should rank.", eval: () => ({ status: R(!robotsMeta.includes("noindex") && !(page.headers["x-robots-tag"] ?? "").includes("noindex")), detail: robotsMeta.includes("noindex") ? "Page is set to noindex." : "No noindex directive." }) },
    { id: "robots", label: "robots.txt", weight: 3, fix: "Publish a robots.txt that links to your sitemap.", eval: () => ({ status: R(hasRobots), detail: hasRobots ? "robots.txt found." : "robots.txt not found." }) },
    { id: "sitemap", label: "XML sitemap", weight: 3, fix: "Publish /sitemap.xml and submit it in Google Search Console.", eval: () => ({ status: R(hasSitemap), detail: hasSitemap ? "sitemap.xml found." : "sitemap.xml not found." }) },
    { id: "speed", label: "Server response time", weight: 5, fix: "Use caching, a CDN and faster hosting to cut response time below 1.5s.", eval: () => ({ status: page.ms < 1500 ? "pass" : page.ms < 3000 ? "warn" : "fail", detail: `${page.ms} ms to fetch the page.` }) },
    { id: "weight", label: "HTML size", weight: 3, fix: "Reduce page HTML size (under 500 KB).", eval: () => ({ status: bytes < 500_000 ? "pass" : bytes < 1_000_000 ? "warn" : "fail", detail: `${Math.round(bytes / 1024)} KB of HTML.` }) },
  ];

  const checks: Check[] = rules.map(({ eval: ev, ...rule }) => ({ ...rule, ...ev() }));
  const total = checks.reduce((s, c) => s + c.weight, 0);
  const earned = checks.reduce((s, c) => s + c.weight * (c.status === "pass" ? 1 : c.status === "warn" ? 0.5 : 0), 0);
  const quickWins = checks.filter((c) => c.status !== "pass").sort((a, b) => b.weight - a.weight).slice(0, 5).map((c) => `${c.label}: ${c.fix}`);
  return { url: page.finalUrl, score: Math.round((earned / total) * 100), checks, quickWins, ms: page.ms, bytes };
}

export function reportEmail(name: string, r: AuditReport): string {
  const mark = { pass: "✔", warn: "!", fail: "✘" } as const;
  return [
    `Hi ${name},`, "", `Here is your free SEO & AEO audit for ${r.url}.`, "", `Overall score: ${r.score} / 100`, "",
    "Top quick wins:", ...(r.quickWins.length ? r.quickWins.map((q, i) => `${i + 1}. ${q}`) : ["Nothing urgent. Nicely done."]), "",
    "All checks:", ...r.checks.map((c) => `[${mark[c.status]}] ${c.label}: ${c.detail}`), "",
    "Want a free 20-minute walkthrough of this report? Reply to this email or book a call on our website.", "", "NovaBloom",
  ].join("\n");
}
