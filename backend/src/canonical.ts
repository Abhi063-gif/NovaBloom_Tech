/** Sends http:// and www. visitors to the one real address in a single permanent redirect. Other hosts are left alone. */
export function canonicalRedirect(request: Request, siteUrl?: string): Response | null {
  if (!siteUrl) return null;
  const url = new URL(request.url);
  const site = new URL(siteUrl);
  const isApex = url.hostname === site.hostname;
  if (!isApex && url.hostname !== `www.${site.hostname}`) return null;
  if (isApex && url.protocol === site.protocol) return null;
  // 308 keeps the method and body of a form post; 301 is the widely understood answer for page views.
  const status = request.method === "GET" || request.method === "HEAD" ? 301 : 308;
  return new Response(null, { status, headers: { Location: `${site.origin}${url.pathname}${url.search}` } });
}

/** Workers Assets answers /about with a temporary redirect to /about/. The move is permanent, so say so. */
export function permanentSlash(res: Response, url: URL): Response {
  if (res.status !== 307) return res;
  const location = res.headers.get("location");
  if (!location) return res;
  const target = new URL(location, url);
  if (target.origin !== url.origin || target.pathname !== `${url.pathname}/`) return res;
  return new Response(null, { status: 301, headers: { Location: `${target.pathname}${url.search}` } });
}
