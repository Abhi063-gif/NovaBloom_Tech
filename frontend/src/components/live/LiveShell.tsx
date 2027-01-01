"use client";
import { EmptyState } from "@/components/EmptyState";
import { useLiveCms } from "@/components/LiveCms";
import { Section } from "@/components/Section";
import { mapPosts, mapProjects, mapSite } from "@/lib/cmsTransform";
import { ArticleLive, CaseStudyLive } from "./MarketingPagesLive";

/** The worker swaps this mark for the page's own text, so visitors and crawlers can read it before the live content loads. */
const TEXT = { __html: "__nb_body__" };

export function LiveShell({ kind }: { kind: "portfolio" | "blog" }) {
  const live = useLiveCms();
  if (!live) {
    return (
      <div className="on-dark bg-navy text-bg">
        <div className="mx-auto min-h-screen max-w-6xl space-y-6 px-6 pb-24 pt-44" suppressHydrationWarning dangerouslySetInnerHTML={TEXT} />
      </div>
    );
  }
  const slug = decodeURIComponent(window.location.pathname.split("/")[2] ?? "");
  if (kind === "portfolio") {
    const project = mapProjects(live).find((x) => x.slug === slug);
    if (project) return <CaseStudyLive slug={slug} initialProject={project} />;
  } else {
    const post = mapPosts(live).find((x) => x.slug === slug);
    if (post) return <ArticleLive slug={slug} initialPost={post} initialSiteName={mapSite(live).name} />;
  }
  return <Section label="Not found" className="pt-44!"><EmptyState title="This page is not available" text="It may have been moved or taken down." action={{ label: kind === "portfolio" ? "See our work" : "Read the blog", href: `/${kind}` }} /></Section>;
}
