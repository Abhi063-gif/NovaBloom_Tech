export type Post = { slug: string; title: string; category: "Web Dev" | "SEO" | "AEO" | "Social" | "Case Insights"; excerpt: string; read: string; author: string; date: string; cover: string; body: { type: "p" | "h2" | "quote" | "list"; text?: string; items?: string[] }[]; ready: boolean; metaTitle: string; faq: { q: string; a: string }[] };

export const blogCategories = [
  { label: "Web Dev", slug: "web-dev" }, { label: "SEO", slug: "seo" }, { label: "AEO", slug: "aeo" }, { label: "Social", slug: "social" }, { label: "Case Insights", slug: "case-insights" },
] as const;

/** A category page is worth a search result once it lists at least three articles; until then it is noindex. */
export const categoryIsFull = (posts: Pick<Post, "category">[], label: string) => posts.filter((p) => p.category === label).length >= 3;
