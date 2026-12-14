import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import type { Fetcher } from "./auditCore.js";

export { runAudit, reportEmail, createWorkerSafeFetcher, type Check, type AuditReport, type FetchResult, type Fetcher } from "./auditCore.js";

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
