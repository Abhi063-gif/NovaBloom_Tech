export type Check = { id: string; label: string; status: "pass" | "warn" | "fail"; detail: string; weight: number; fix: string };
export type AuditReport = { url: string; score: number; checks: Check[]; quickWins: string[]; ms: number; bytes: number };
export type FetchResult = { status: number; body: string; headers: Record<string, string>; ms: number; finalUrl: string };
export type Fetcher = (url: string) => Promise<FetchResult>;

const attr = (tag: string, name: string) => new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1];
const metaContent = (html: string, key: string, by: "name" | "property" = "name") => {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) if (attr(m[0], by)?.toLowerCase() === key) return attr(m[0], "content")?.trim();
  return undefined;
};
const text = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

type Rule = Omit<Check, "status" | "detail"> & { eval: () => { status: Check["status"]; detail: string } };

/** Checks whether an IPv4/IPv6 literal is a private, loopback, link-local, or reserved address (for Worker SSRF guards). */
export function isPublicIpLiteral(addr: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(addr);
  const ip = (mapped?.[1] ?? addr).toLowerCase();
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    if ([a, b, Number(v4[3]), Number(v4[4])].some((n) => n > 255)) return false;
    if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && (b === 0 || b === 168)) return false;
    if (a === 198 && (b === 18 || b === 19)) return false;
    return true;
  }
  if (!ip.includes(":")) return true; // Hostname, not an IP literal.
  if (ip === "::" || ip === "::1" || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe8") || ip.startsWith("fe9") || ip.startsWith("fea") || ip.startsWith("feb") || ip.startsWith("ff")) {
    return false;
  }
  return true;
}

const BLOCKED_HOSTS = new Set(["localhost", "localhost.localdomain", "metadata.google.internal"]);

/** Web-standard safe fetcher for Cloudflare Workers: enforces http/https, ports 80/443, public host/IP, manual redirect checks, and 1.5 MB body limit. */
export function createWorkerSafeFetcher(): Fetcher {
  return async (input) => {
    let url = new URL(input);
    const start = Date.now();
    for (let hop = 0; hop < 5; hop++) {
      if (!/^https?:$/.test(url.protocol)) throw new Error("Only http and https URLs are allowed");
      if (url.port && !["80", "443"].includes(url.port)) throw new Error("Port not allowed");
      const literal = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
      if (!literal || BLOCKED_HOSTS.has(literal) || literal.endsWith(".local") || literal.endsWith(".internal") || !isPublicIpLiteral(literal)) {
        throw new Error("Address not allowed");
      }
      const res = await fetch(url.toString(), {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": "NovaBloomAuditBot/1.0 (+site audit)", Accept: "text/html,*/*;q=0.5" },
        signal: AbortSignal.timeout(8000),
      });
      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const loc = res.headers.get("location");
        if (loc) {
          url = new URL(loc, url);
          continue;
        }
      }
      const reader = res.body?.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          total += value.byteLength;
          if (total > 1_500_000) {
            await reader.cancel();
            throw new Error("Page too large");
          }
          chunks.push(value);
        }
      }
      const combined = new Uint8Array(total);
      let off = 0;
      for (const c of chunks) {
        combined.set(c, off);
        off += c.byteLength;
      }
      const headers: Record<string, string> = {};
      res.headers.forEach((v, k) => {
        headers[k.toLowerCase()] = v;
      });
      return { status: res.status, body: new TextDecoder().decode(combined), headers, ms: Date.now() - start, finalUrl: url.toString() };
    }
    throw new Error("Too many redirects");
  };
}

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
  const bytes = new TextEncoder().encode(html).byteLength;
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
