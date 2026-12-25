import Link from "next/link";
import { blogCategories } from "@/content/blog";

export function CategoryChips({ active }: { active?: string }) {
  return (
    <nav aria-label="Blog categories" className="flex flex-wrap justify-center gap-3 max-md:gap-2">
      <Link href="/blog" className="chip" aria-selected={!active} aria-current={!active ? "page" : undefined}>All</Link>
      {blogCategories.map((c) => <Link key={c.slug} href={`/blog/category/${c.slug}`} className="chip" aria-selected={active === c.slug} aria-current={active === c.slug ? "page" : undefined}>{c.label}</Link>)}
    </nav>
  );
}
