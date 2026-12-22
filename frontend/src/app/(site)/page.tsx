import { HomeLive } from "@/components/live/HomeLive";
import { getList, getPosts, getProjects, getReviews, getServices, getStats } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "NovaBloom: Web Development, SEO & AEO and Social Media Agency",
  description: "NovaBloom is a digital marketing agency: fast SEO-ready websites, SEO & AEO that gets you cited by AI, and social media that grows an audience. Book a free strategy call.",
  path: "/",
});

export default async function HomePage() {
  const [posts, projects, reviews, serviceList, stats, trusted, process, why] = await Promise.all([
    getPosts(),
    getProjects(),
    getReviews(),
    getServices(),
    getStats("home"),
    getList("trusted"),
    getList("process"),
    getList("why"),
  ]);
  return <HomeLive initial={{ posts, projects, reviews, serviceList, stats, trusted, process, why }} />;
}
