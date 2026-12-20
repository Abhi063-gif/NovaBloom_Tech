import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";

// Both colours mirror --color-navy / --color-bg in tokens.css; the manifest needs literal values.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}: Web Development, SEO & AEO, Social Media`,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: "#F7F9FC",
    theme_color: "#01214D",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }, { src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
