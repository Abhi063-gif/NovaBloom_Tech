/** One piece of an article. Written in the admin as simple marks; see toBody in lib/cmsTransform.ts. */
export type Block = {
  type: "p" | "h2" | "h3" | "quote" | "note" | "list" | "steps" | "table" | "image" | "takeaways" | "sources";
  text?: string; id?: string; label?: string; items?: string[]; rows?: string[][]; src?: string; alt?: string; caption?: string;
};
export type Post = { slug: string; title: string; category: "Web Dev" | "SEO" | "AEO" | "Social" | "Case Insights"; excerpt: string; read: string; author: string; date: string; cover: string; /** When the text last changed, or "" if never. */ modified: string; body: Block[]; ready: boolean; metaTitle: string; faq: { q: string; a: string }[] };

export const blogCategories = [
  { label: "Web Dev", slug: "web-dev" }, { label: "SEO", slug: "seo" }, { label: "AEO", slug: "aeo" }, { label: "Social", slug: "social" }, { label: "Case Insights", slug: "case-insights" },
] as const;

/** Up to three other articles, the same category first, without their text so pages stay light. */
export const relatedPosts = (posts: Post[], p: Post): Post[] =>
  posts.filter((x) => x.slug !== p.slug && x.ready).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 3).map((x) => ({ ...x, body: [], faq: [] }));

/** A category page is worth a search result once it lists at least three articles; until then it is noindex. */
export const categoryIsFull = (posts: Pick<Post, "category">[], label: string) => posts.filter((p) => p.category === label).length >= 3;
