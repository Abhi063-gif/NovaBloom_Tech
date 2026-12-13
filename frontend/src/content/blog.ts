export type Post = { slug: string; title: string; category: "Web Dev" | "SEO" | "AEO" | "Social" | "Case Insights"; excerpt: string; read: string; author: string; date: string; cover: string; body: { type: "p" | "h2" | "quote" | "list"; text?: string; items?: string[] }[]; ready: boolean };

export const blogCategories = [
  { label: "Web Dev", slug: "web-dev" }, { label: "SEO", slug: "seo" }, { label: "AEO", slug: "aeo" }, { label: "Social", slug: "social" }, { label: "Case Insights", slug: "case-insights" },
] as const;
