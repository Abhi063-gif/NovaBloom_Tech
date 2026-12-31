import { cache } from "react";
import {
  type CmsContent,
  mapFaqGroups,
  mapFaqs,
  mapJobs,
  mapList,
  mapPosts,
  mapPricing,
  mapProjects,
  mapReviews,
  mapServiceFaqs,
  mapServices,
  mapSettings,
  mapSite,
  mapStats,
  mapTeam,
} from "./cmsTransform";
import type { ServiceKey } from "@/content/services";

const API = process.env.API_URL ?? "http://localhost:4000";

/** Everything the admin panel manages. All site content is read from the API; nothing here is bundled demo data. */
// The last good copy, so a slow or briefly unreachable API shows slightly old content instead of empty sections.
let lastGood: CmsContent | null = null;

const load = cache(async (): Promise<CmsContent | null> => {
  const buildFile = process.env.CMS_BUILD_FILE;
  if (buildFile) {
    const fs = await import("node:fs");
    lastGood = JSON.parse(fs.readFileSync(buildFile, "utf8")) as CmsContent;
    return lastGood;
  }
  try {
    const fetchInit: RequestInit & { next?: { revalidate: number } } =
      process.env.NEXT_OUTPUT === "export" ? { signal: AbortSignal.timeout(4000) } : { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) };
    const res = await fetch(`${API}/api/public/content`, fetchInit);
    if (res.ok) lastGood = (await res.json()) as CmsContent;
    return lastGood;
  } catch (err) {
    // A build with the API down would bake empty pages into the site, so fail loudly instead.
    if (process.env.NEXT_PHASE === "phase-production-build") throw new Error(`Cannot build: the API at ${API} is not reachable. Start the backend first.`, { cause: err });
    return lastGood;
  }
});

export const getServices = async () => mapServices(await load());
export const getPricing = async () => mapPricing(await load());
export const getPosts = async () => mapPosts(await load());
export const getProjects = async () => mapProjects(await load());
export const getReview = async () => mapReviews(await load())[0] ?? null;
export const getReviews = async () => mapReviews(await load());
export const getSettings = async () => mapSettings(await load());
export const getSite = async () => mapSite(await load());
export const getFaqs = async (quick = false) => mapFaqs(await load(), quick);
export const getServiceFaqs = async (key: ServiceKey) => mapServiceFaqs(await load(), key);
export const getFaqGroups = async () => mapFaqGroups(await load());
export const getStats = async (group: string) => mapStats(await load(), group);
export const getTeam = async () => mapTeam(await load());
export const getJobs = async () => mapJobs(await load());
export const getList = async (group: string) => mapList(await load(), group);
