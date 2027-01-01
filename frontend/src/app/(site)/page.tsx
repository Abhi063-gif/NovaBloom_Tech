import { JsonLd } from "@/components/JsonLd";
import { HomeLive } from "@/components/live/HomeLive";
import { getFaqGroups, getList, getPosts, getProjects, getReviews, getServices, getStats } from "@/lib/cms";
import { aboutFaqs } from "@/lib/cmsTransform";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

const title = "NovaBloom: Web Development, SEO & Social Media Agency India";
const description = "NovaBloom (NovaBloom Tech) is a digital marketing agency in Jalandhar, India: websites, SEO & AEO, social media and brand kits. Book a free call.";

export const metadata = pageMetadata({ title, description, path: "/" });

export default async function HomePage() {
  const [posts, projects, reviews, serviceList, stats, trusted, process, why, faqGroups] = await Promise.all([
    getPosts(),
    getProjects(),
    getReviews(),
    getServices(),
    getStats("home"),
    getList("trusted"),
    getList("process"),
    getList("why"),
    getFaqGroups(),
  ]);
  return (
    <>
      <JsonLd data={webPageJsonLd("WebPage", title, description, "/")} />
      <HomeLive initial={{ posts, projects, reviews, serviceList, stats, trusted, process, why, faqs: aboutFaqs(faqGroups) }} />
    </>
  );
}
