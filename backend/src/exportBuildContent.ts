import fs from "node:fs";
import path from "node:path";
import { seedContent } from "./seedData.js";
import { createMemoryStore, type Row } from "./store.js";

const PUBLIC_KEYS = ["site_name", "tagline", "public_email", "phone", "whatsapp", "booking_link", "maintenance_mode"];
const clean = (row: Row): Row => ({ ...row });

const outPath = process.argv[2];
if (!outPath) {
  console.error("Usage: tsx src/exportBuildContent.ts <output-json-path>");
  process.exit(1);
}

const store = createMemoryStore();
await seedContent(store);

const [services, packages, projects, posts, testimonials, faqs, stats, team, jobs, lists] = await Promise.all(
  (["services", "packages", "portfolio", "blog_posts", "testimonials", "faqs", "stats", "team_members", "jobs", "list_items"] as const).map((t) => store.list(t)),
);
const settings = await store.getSettings();
const shown = (rows: Row[]) => rows.filter((r) => Number(r.visible) === 1).sort((x, y) => Number(x.display_order) - Number(y.display_order));

const payload = {
  services: shown(services),
  packages: shown(packages),
  faqs: shown(faqs),
  stats: shown(stats),
  team: shown(team),
  jobs: shown(jobs),
  lists: shown(lists),
  projects: projects.filter((r) => Number(r.published) === 1),
  posts: posts.filter((p) => p.status === "published").map(clean),
  testimonials: testimonials.filter((t) => Number(t.visible) === 1),
  settings: Object.fromEntries(Object.entries(settings).filter(([k]) => PUBLIC_KEYS.includes(k))),
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload), "utf8");
console.log(`Exported build content to ${outPath}`);
